// Run after npm run build, against a disposable PostgreSQL database only:
// IMPORT_TEST_PORT=<port> node --test test/product-import.integration.mjs
import 'reflect-metadata';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { DataSource } from 'typeorm';
import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { Product } from '../dist/product/entities/product.entity.js';
import { ProductImport } from '../dist/product/entities/product-import.entity.js';
import { Inventory } from '../dist/inventory/entities/inventory.entity.js';
import { Category } from '../dist/categories/entities/category.entity.js';
import { StockMovement } from '../dist/stock-movement/entities/stock-movement.entity.js';
import { Organization } from '../dist/organization/entities/organization.entity.js';
import { User } from '../dist/users/user.Entity.js';
import { ProductService } from '../dist/product/product.service.js';
import { ProductController } from '../dist/product/product.controller.js';
import { UsersService } from '../dist/users/users.service.js';

const port = Number(process.env.IMPORT_TEST_PORT);
if (!Number.isInteger(port) || port < 1024)
  throw new Error('Set IMPORT_TEST_PORT to your disposable PostgreSQL port.');
const connection = {
  host: '127.0.0.1',
  port,
  user: 'postgres',
  password: 'import-test-only',
  database: 'sellerflow_import_test',
};
const schema = 'import_test_' + randomUUID().replaceAll('-', '');
let admin,
  db,
  app,
  service,
  orgA,
  orgB,
  userA,
  userB,
  categoryA,
  categoryB,
  cookieA,
  cookieB;
const row = {
  name: 'Tea',
  category: '',
  purchase_price: '10.00',
  selling_price: '15.50',
  stock_quantity: 3,
  minimum_stock: 1,
};
const dto = (rows = [row]) => ({ rows, request_id: randomUUID() });
const post = (path, body, cookie = cookieA) => {
  const req = request(app.getHttpServer()).post(`/product/import/${path}`);
  if (cookie) req.set('Cookie', cookie);
  return req.send(body);
};
before(async () => {
  admin = new pg.Client(connection);
  await admin.connect();
  await admin.query(`CREATE SCHEMA "${schema}"`);
  db = new DataSource({
    type: 'postgres',
    ...connection,
    username: connection.user,
    schema,
    entities: [
      Product,
      ProductImport,
      Inventory,
      Category,
      StockMovement,
      Organization,
      User,
    ],
    synchronize: true,
  });
  await db.initialize();
  const users = db.getRepository(User);
  userA = await users.save(
    users.create({ email: 'a@example.test', password: 'test' }),
  );
  userB = await users.save(
    users.create({ email: 'b@example.test', password: 'test' }),
  );
  const orgs = db.getRepository(Organization);
  orgA = await orgs.save(
    orgs.create({ ownerUserId: userA.id, organization_name: 'A' }),
  );
  orgB = await orgs.save(
    orgs.create({ ownerUserId: userB.id, organization_name: 'B' }),
  );
  await users.update(userA.id, { organization_id: orgA.id });
  await users.update(userB.id, { organization_id: orgB.id });
  await db.getRepository(Inventory).save([
    { organization_id: orgA.id, name: 'A', city: 'Fes' },
    { organization_id: orgB.id, name: 'B', city: 'Fes' },
  ]);
  categoryA = await db
    .getRepository(Category)
    .save({ organization_id: orgA.id, name: 'Tea' });
  categoryB = await db
    .getRepository(Category)
    .save({ organization_id: orgB.id, name: 'Other org only' });
  service = new ProductService(
    db.getRepository(Product),
    db.getRepository(Inventory),
    db.getRepository(Category),
    db,
    undefined,
  );
  const jwt = new JwtService({ secret: 'import-test-secret' });
  // Use the real membership lookup with its repository, without unrelated mail dependencies.
  const usersService = Object.create(UsersService.prototype);
  // Repository field name follows the application's UsersService constructor.
  Object.assign(usersService, { usersRepository: users });
  const module = await Test.createTestingModule({
    controllers: [ProductController],
    providers: [
      { provide: ProductService, useValue: service },
      { provide: UsersService, useValue: usersService },
      { provide: JwtService, useValue: jwt },
      {
        provide: ConfigService,
        useValue: new ConfigService({ JWT_SECRET: 'import-test-secret' }),
      },
    ],
  }).compile();
  app = module.createNestApplication({ logger: false });
  app.use(cookieParser());
  app.useBodyParser('json', { limit: '2mb' });
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  await app.init();
  cookieA = `accessToken=${await jwt.signAsync({ id: userA.id, usertype: 'admin' })}`;
  cookieB = `accessToken=${await jwt.signAsync({ id: userB.id, usertype: 'admin' })}`;
});
after(async () => {
  if (app) await app.close();
  if (db?.isInitialized) await db.destroy();
  if (admin) {
    await admin.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    await admin.end();
  }
});

void test('migration creates the receipt table and can run twice', async () => {
  const runner = db.createQueryRunner();
  await runner.connect();
  try {
    await runner.query(`SET search_path TO "${schema}"`);
    await runner.query(`DROP TABLE "${schema}".product_imports`);
    const sql = await readFile(
      new URL('../scripts/migrations/007-product-imports.sql', import.meta.url),
      'utf8',
    );
    await runner.query(sql);
    await runner.query(sql);
    assert.equal(await db.getRepository(ProductImport).count(), 0);
  } finally {
    await runner.query('SET search_path TO public');
    await runner.release();
  }
});
void test('preview is read-only and categories are scoped to authenticated organization', async () => {
  const count = await db.getRepository(Product).count();
  const valid = await post('preview', {
    rows: [{ ...row, category: categoryA.name }],
  });
  assert.equal(valid.status, 201, JSON.stringify(valid.body));
  assert.equal(valid.body.canImport, true);
  const foreign = await post('preview', {
    rows: [{ ...row, category: categoryB.name }],
  });
  assert.equal(foreign.status, 201);
  assert.equal(foreign.body.canImport, false);
  assert.equal(foreign.body.rows[0].errors.length, 1);
  assert.equal(await db.getRepository(Product).count(), count);
});
void test('missing or invalid authentication is rejected on both endpoints', async () => {
  for (const endpoint of ['preview', 'confirm']) {
    assert.equal((await post(endpoint, dto(), null)).status, 401);
    assert.equal(
      (await post(endpoint, dto(), 'accessToken=invalid')).status,
      401,
    );
  }
});
void test('DTO rejects malformed rows, excessive counts, invalid money and client organization IDs', async () => {
  const cases = [
    { rows: [] },
    { rows: [null] },
    { rows: [[]] },
    { rows: Array(501).fill(row) },
    { rows: [{ ...row, selling_price: '1e3' }] },
    { rows: [{ ...row, purchase_price: '1.234' }] },
    { rows: [{ ...row, stock_quantity: '3' }] },
    { rows: [{ ...row, minimum_stock: -1 }] },
    { rows: [{ ...row, stock_quantity: 2147483648 }] },
    { rows: [{ ...row, name: ' ' }] },
    { rows: [{ ...row, category: null }] },
    { rows: [{ ...row, inventory_id: 999 }] },
    { rows: [row], organization_id: orgB.id },
  ];
  for (const body of cases)
    assert.equal(
      (await post('preview', body)).status,
      400,
      JSON.stringify(body),
    );
  assert.equal((await post('confirm', { rows: [row] })).status, 400);
  assert.equal(
    (await post('confirm', { rows: [row], request_id: 'invalid' })).status,
    400,
  );
});
void test('preview accepts a valid 500-row request larger than 100 KB', async () => {
  const rows = Array.from({ length: 500 }, () => ({
    ...row,
    name: 'X'.repeat(100),
  }));
  assert.ok(Buffer.byteLength(JSON.stringify({ rows })) > 100 * 1024);
  const response = await post('preview', { rows });
  assert.equal(response.status, 201, JSON.stringify(response.body));
  assert.equal(response.body.validRows, 500);
});
void test('confirmation creates products and initial stock audit entries, then replays same receipt', async () => {
  const body = dto([
    { ...row, category: categoryA.name },
    { ...row, name: 'Zero stock', stock_quantity: 0 },
  ]);
  const first = await post('confirm', body);
  assert.equal(first.status, 201, JSON.stringify(first.body));
  assert.equal(first.body.importedCount, 2);
  const [productId, zeroId] = first.body.productIds;
  const product = await db.getRepository(Product).findOneOrFail({
    where: { id: productId },
    relations: { inventory: true },
  });
  assert.equal(product.inventory.organization_id, orgA.id);
  assert.equal(product.category_id, categoryA.id);
  const movements = await db
    .getRepository(StockMovement)
    .findBy({ product_id: productId });
  assert.equal(movements.length, 1);
  assert.equal(movements[0].quantity, 3);
  assert.equal(movements[0].user_id, userA.id);
  assert.equal(
    await db.getRepository(StockMovement).countBy({ product_id: zeroId }),
    0,
  );
  const before = await db.getRepository(Product).count();
  assert.deepEqual((await post('confirm', body)).body, first.body);
  assert.equal(await db.getRepository(Product).count(), before);
  const conflict = await post('confirm', {
    ...body,
    rows: [{ ...row, name: 'Changed' }],
  });
  assert.equal(conflict.status, 409);
});
void test('concurrent identical confirmations create only one product and movement', async () => {
  const body = dto();
  const count = await db.getRepository(Product).count();
  const responses = await Promise.all([
    post('confirm', body),
    post('confirm', body),
  ]);
  for (const response of responses)
    assert.equal(response.status, 201, JSON.stringify(response.body));
  assert.deepEqual(responses[0].body, responses[1].body);
  assert.equal(await db.getRepository(Product).count(), count + 1);
  assert.equal(
    await db
      .getRepository(StockMovement)
      .countBy({ product_id: responses[0].body.productIds[0] }),
    1,
  );
});
void test('another organization using the same request key receives its own products', async () => {
  const body = dto();
  const first = await post('confirm', body);
  const second = await post('confirm', body, cookieB);
  assert.equal(first.status, 201);
  assert.equal(second.status, 201);
  assert.notDeepEqual(first.body.productIds, second.body.productIds);
  const product = await db.getRepository(Product).findOneOrFail({
    where: { id: second.body.productIds[0] },
    relations: { inventory: true },
  });
  assert.equal(product.inventory.organization_id, orgB.id);
});
void test('confirmation rechecks category after preview without partial inserts', async () => {
  const category = await db
    .getRepository(Category)
    .save({ organization_id: orgA.id, name: 'Temporary' });
  const body = dto([{ ...row, category: category.name }]);
  assert.equal(
    (await post('preview', { rows: body.rows })).body.canImport,
    true,
  );
  await db.getRepository(Category).delete(category.id);
  const count = await db.getRepository(Product).count();
  assert.equal((await post('confirm', body)).status, 400);
  assert.equal(await db.getRepository(Product).count(), count);
  assert.equal(
    await db
      .getRepository(ProductImport)
      .countBy({ request_id: body.request_id }),
    0,
  );
});
void test('stock movement failure rolls back products and receipt; same key can then retry', async () => {
  const body = dto([{ ...row, stock_quantity: 13 }]);
  const count = await db.getRepository(Product).count();
  await db.query(
    `ALTER TABLE "${schema}".stock_movements ADD CONSTRAINT test_reject_quantity CHECK (quantity <> 13)`,
  );
  try {
    await assert.rejects(service.confirmImport(body, orgA.id, userA.id));
    assert.equal(await db.getRepository(Product).count(), count);
    assert.equal(
      await db
        .getRepository(ProductImport)
        .countBy({ request_id: body.request_id }),
      0,
    );
  } finally {
    await db.query(
      `ALTER TABLE "${schema}".stock_movements DROP CONSTRAINT test_reject_quantity`,
    );
  }
  assert.equal(
    (await service.confirmImport(body, orgA.id, userA.id)).importedCount,
    1,
  );
});
