import cookieParser from 'cookie-parser';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { User } from '../src/users/user.Entity.js';
import { userType } from '../src/utils/enums.js';
import { Organization } from '../src/organization/entities/organization.entity.js';
import { Inventory } from '../src/inventory/entities/inventory.entity.js';
import { Product } from '../src/product/entities/product.entity.js';
import { Purchase } from '../src/purchases/entities/purchase.entity.js';
import { StockMovement } from '../src/stock-movement/entities/stock-movement.entity.js';
import { Activity } from '../src/recent-activities/entities/recent-activity.entity.js';

/**
 * Purchase of a product typed in the New Purchase Order form.
 *
 * An unknown name creates the inventory product, stocked with the purchased
 * items and priced with the selling price entered in the form, so the Caisse
 * never sells it at 0 MAD. A known name (any case) reuses the product.
 *
 * Runs against a real Postgres in a throwaway schema (DB_HOST, DB_PORT,
 * DB_USERNAME, DB_PASSWORD, DB_NAME), like sales-refund.e2e-spec.ts.
 */
describe('purchases: new product typed in the form', () => {
  const schema = 'test_' + randomUUID().replaceAll('-', '');
  const options = {
    type: 'postgres' as const,
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  };
  const admin = new DataSource(options);
  let app: INestApplication;
  let db: DataSource;
  const cookies = new Map<number, string>();
  const sessionIds = new Map<number, number>();

  const as = (org = 1) =>
    request.agent(app.getHttpServer()).set('Cookie', cookies.get(org)!);

  const purchase = (body: Record<string, unknown>, org = 1) =>
    as(org)
      .post('/purchases')
      .send({
        supplier: 'Acme',
        items: 12,
        total: 1200,
        status: 'paid',
        vatRate: 20,
        vatDeductible: true,
        paymentMethod: 'cash',
        ...body,
      });

  const productsNamed = (name: string, org = 1) =>
    db
      .getRepository(Product)
      .createQueryBuilder('product')
      .innerJoin('product.inventory', 'inventory')
      .where('inventory.organization_id = :org', { org })
      .andWhere('LOWER(product.name) = LOWER(:name)', { name })
      .getMany();

  const sell = (productId: number, quantity: number, paid: number, org = 1) =>
    as(org)
      .post('/sales')
      .send({
        request_id: randomUUID(),
        caisse_session_id: sessionIds.get(org),
        payment_method: 'cash',
        items: [{ product_id: productId, quantity }],
        payment_amount: paid,
      });

  beforeAll(async () => {
    expect(process.env.DB_NAME, 'DB_NAME must point to a disposable database').toBeTruthy();
    await admin.initialize();
    await admin.query(`CREATE SCHEMA "${schema}"`);
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider('TypeOrmModuleOptions')
      .useValue({ ...options, schema, autoLoadEntities: true, synchronize: true })
      .compile();
    app = module.createNestApplication();
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();
    db = app.get(DataSource);

    for (const org of [1, 2]) {
      const user = await db.getRepository(User).save({
        email: `purchase-${org}@example.invalid`,
        password: 'fixture-only-not-used-for-login',
        role: userType.ADMIN,
        isAccountVerified: true,
      });
      await db.getRepository(Organization).save({
        id: org,
        organization_name: `Organization ${org}`,
        ownerUserId: user.id,
      });
      await db.getRepository(User).update(user.id, { organization_id: org });
      cookies.set(
        org,
        `accessToken=${await app.get(JwtService).signAsync({ id: user.id, usertype: user.role })}`,
      );
      await db.getRepository(Inventory).save({ organization_id: org, name: 'Shop', city: 'Fes' });
      const session = await as(org).post('/caisse/sessions').send({ opening_balance: 0 }).expect(201);
      sessionIds.set(org, session.body.id);
    }
  });

  afterAll(async () => {
    await app?.close();
    if (admin.isInitialized) {
      await admin.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
      await admin.destroy();
    }
  });

  it('rejects an invalid new product without creating anything', async () => {
    const purchasesBefore = await db.getRepository(Purchase).count();
    const productsBefore = await db.getRepository(Product).count();

    const missingPrice = await purchase({ product: 'Wool Scarf' }).expect(400);
    expect(missingPrice.body.message).toBe('Selling price is required for a new product');
    await purchase({ product: 'Wool Scarf', sellingPrice: 0 }).expect(400);
    for (const product of ['   ', 'a', 'x'.repeat(101), 'NEW ITEM (2 : on stock)', 'Tee <b>']) {
      await purchase({ product, sellingPrice: 50 }).expect(400);
    }

    expect(await db.getRepository(Purchase).count()).toBe(purchasesBefore);
    expect(await db.getRepository(Product).count()).toBe(productsBefore);
  });

  it('creates the product with the purchased stock, cost and selling price', async () => {
    const res = await purchase({ product: '  Linen Shirt  ', sellingPrice: 150 }).expect(201);
    expect(res.body.product).toBe('Linen Shirt');

    const [product] = await productsNamed('Linen Shirt');
    expect(product).toMatchObject({
      name: 'Linen Shirt',
      stock_quantity: 12,
      purchase_price: '83.33', // 1200 incl. 20% recoverable VAT = 1000 / 12
      selling_price: '150.00',
      vat_rate: 20,
    });
    const movements = await db.getRepository(StockMovement).findBy({ product_id: product.id });
    expect(movements.map((m) => [m.type, m.quantity])).toEqual([['purchase', 12]]);
  });

  it('reuses an existing product typed in another case, without asking a price', async () => {
    await purchase({ product: 'linen shirt', items: 3, total: 300 }).expect(201);
    const products = await productsNamed('Linen Shirt');
    expect(products).toHaveLength(1);
    expect(products[0].stock_quantity).toBe(15);
    expect(products[0].selling_price).toBe('150.00');
  });

  it('creates one product when two purchases type the same new name at once', async () => {
    const results = await Promise.all(
      [1, 2, 3].map(() => purchase({ product: 'Cotton Cap', items: 2, total: 100, sellingPrice: 40 })),
    );
    expect(results.map((r) => r.status)).toEqual([201, 201, 201]);
    const products = await productsNamed('Cotton Cap');
    expect(products).toHaveLength(1);
    expect(products[0].stock_quantity).toBe(6);
  });

  it('cancelling the purchase takes its stock back out', async () => {
    const res = await purchase({ product: 'Denim Jacket', items: 4, total: 800, sellingPrice: 300 }).expect(201);
    await as().patch(`/purchases/${res.body.dbId}/status`).send({ status: 'cancelled' }).expect(200);
    const [product] = await productsNamed('Denim Jacket');
    expect(product.stock_quantity).toBe(0);
  });

  it('the Caisse sells the new product at its selling price and refuses a 0 price', async () => {
    const [product] = await productsNamed('Linen Shirt');
    const sale = await sell(product.id, 2, 300).expect(201);
    expect(sale.body.change).toBe(0); // 2 x 150

    await db.getRepository(Product).update(product.id, { selling_price: '0' });
    const refused = await sell(product.id, 1, 10).expect(400);
    expect(refused.body.message).toBe('Set a selling price for Linen Shirt before selling it');
    expect((await db.getRepository(Product).findOneByOrFail({ id: product.id })).stock_quantity).toBe(13);
    await db.getRepository(Product).update(product.id, { selling_price: '150' });
  });

  it('keeps organizations apart', async () => {
    const [mine] = await productsNamed('Linen Shirt');
    await purchase({ productId: mine.id }, 2).expect(404);

    await purchase({ product: 'Linen Shirt', sellingPrice: 90 }, 2).expect(201);
    const [theirs] = await productsNamed('Linen Shirt', 2);
    expect(theirs.id).not.toBe(mine.id);
    expect(theirs.stock_quantity).toBe(12);
    expect((await db.getRepository(Product).findOneByOrFail({ id: mine.id })).stock_quantity).toBe(13);
  });

  it('the inventory API refuses a 0 selling price', async () => {
    await as()
      .post('/product')
      .send({ name: 'Free Thing', purchase_price: 5, selling_price: 0 })
      .expect(400);
  });

  it('logs product create and update activities with the real id and name', async () => {
    const created = await as()
      .post('/product')
      .send({ name: 'Logged Lamp', purchase_price: 5, selling_price: 9 })
      .expect(201);
    await as()
      .patch(`/product/${created.body.id}`)
      .send({ selling_price: 10 })
      .expect(200);
    const rows = (
      await db.getRepository(Activity).find({ order: { id: 'ASC' } })
    ).filter((r) => r.metadata?.productId === created.body.id);
    expect(rows.map((r: { type: string }) => r.type)).toEqual([
      'product_created',
      'product_update',
    ]);
    expect(rows[0].description).toBe('created product "Logged Lamp"');
    expect(rows[1].description).toBe('updated product "Logged Lamp"');
  });
});
