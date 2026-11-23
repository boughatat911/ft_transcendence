import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { DataSource, type QueryRunner } from 'typeorm';

const migration = await readFile(
  new URL('../scripts/migrations/003-single-warehouse.sql', import.meta.url),
  'utf8',
);

const removeSku = await readFile(
  new URL('../scripts/migrations/004-remove-product-sku.sql', import.meta.url),
  'utf8',
);

describe('single warehouse and product migration', () => {
  const db = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });
  let runner: QueryRunner;
  let schema: string;
  beforeAll(async () => {
    await db.initialize();
  });
  beforeEach(async () => {
    schema = 'warehouse_test_' + randomUUID().replaceAll('-', '');
    runner = db.createQueryRunner();
    await runner.connect();
    await runner.query(`CREATE SCHEMA "${schema}"`);
    await runner.query(`SET search_path TO "${schema}"`);
    await runner.query(`
      CREATE TABLE organizations (id integer PRIMARY KEY, city varchar);
      CREATE TABLE inventory (id serial PRIMARY KEY, organization_id integer NOT NULL, name varchar NOT NULL, city varchar NOT NULL);
      CREATE TABLE products (id serial PRIMARY KEY, inventory_id integer REFERENCES inventory(id) ON DELETE CASCADE, sku varchar NOT NULL, stock_quantity integer NOT NULL, name varchar NOT NULL DEFAULT 'Legacy product');
      CREATE UNIQUE INDEX "IDX_52e1fe076d7a072068b3eb764b" ON products(inventory_id, sku);
      CREATE TABLE history (id serial PRIMARY KEY, product_id integer REFERENCES products(id) ON DELETE CASCADE, quantity integer);
      INSERT INTO organizations VALUES (1, 'Fes'), (2, 'Rabat'), (3, NULL);
      INSERT INTO inventory (organization_id, name, city) VALUES (1, 'Original', 'Fes'), (1, 'Extra', 'Fes'), (2, 'Other business', 'Rabat');
      INSERT INTO products (inventory_id, sku, stock_quantity) VALUES (1, 'A', 4), (2, 'B', 7), (3, 'A', 9);
      INSERT INTO history (product_id, quantity) VALUES (2, 7);
    `);
  });
  afterEach(async () => {
    await runner.query('ROLLBACK');
    await runner.query('SET search_path TO public');
    await runner.query(`DROP SCHEMA "${schema}" CASCADE`);
    await runner.release();
  });
  afterAll(async () => {
    await db.destroy();
  });

  it('consolidates within organizations, preserves products/history, and runs twice', async () => {
    await runner.query(migration);
    await runner.query(removeSku);
    await runner.query(migration);
    await runner.query(removeSku);
    const warehouses = await runner.query(
      'SELECT organization_id, name FROM inventory ORDER BY organization_id',
    );
    expect(warehouses).toEqual([
      { organization_id: 1, name: 'Original' },
      { organization_id: 2, name: 'Other business' },
      { organization_id: 3, name: 'Main warehouse' },
    ]);
    expect(
      await runner.query(
        'SELECT id, inventory_id, stock_quantity FROM products ORDER BY id',
      ),
    ).toEqual([
      { id: 1, inventory_id: 1, stock_quantity: 4 },
      { id: 2, inventory_id: 1, stock_quantity: 7 },
      { id: 3, inventory_id: 3, stock_quantity: 9 },
    ]);
    expect(
      await runner.query('SELECT product_id, quantity FROM history'),
    ).toEqual([{ product_id: 2, quantity: 7 }]);
    const archive = await runner.query(
      'SELECT original_inventory_id, target_inventory_id, product_ids FROM warehouse_consolidation_archive',
    );
    expect(archive).toEqual([
      { original_inventory_id: 2, target_inventory_id: 1, product_ids: [2] },
    ]);
    await expect(
      runner.query(
        "INSERT INTO inventory (organization_id,name,city) VALUES (1,'Another','Fes')",
      ),
    ).rejects.toThrow();
  });

  it('preserves separate products with duplicate legacy codes when consolidating', async () => {
    await runner.query("UPDATE products SET sku = 'A' WHERE id = 2");
    await runner.query(migration);
    await runner.query(removeSku);
    expect(
      await runner.query(
        'SELECT id, inventory_id, stock_quantity FROM products ORDER BY id',
      ),
    ).toEqual([
      { id: 1, inventory_id: 1, stock_quantity: 4 },
      { id: 2, inventory_id: 1, stock_quantity: 7 },
      { id: 3, inventory_id: 3, stock_quantity: 9 },
    ]);
    expect(await runner.query('SELECT product_id FROM history')).toEqual([
      { product_id: 2 },
    ]);
    expect(
      await runner.query(
        "SELECT column_name FROM information_schema.columns WHERE table_schema = $1 AND table_name = 'products' AND column_name = 'sku'",
        [schema],
      ),
    ).toEqual([]);
  });

  it('can rerun consolidation when the removed column is already absent', async () => {
    await runner.query(removeSku);
    await runner.query(migration);
    await runner.query(removeSku);
    expect(
      await runner.query('SELECT COUNT(*)::int AS count FROM products'),
    ).toEqual([{ count: 3 }]);
  });
});
