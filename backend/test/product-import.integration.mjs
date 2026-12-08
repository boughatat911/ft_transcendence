// Run after npm run build, against a disposable PostgreSQL database only:
// IMPORT_TEST_PORT=<port> node --test test/product-import.integration.mjs
import 'reflect-metadata';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { getRepositoryToken } from '@nestjs/typeorm';
import pg from 'pg';
import { DataSource } from 'typeorm';
import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import request from 'supertest';
const buildRoot = process.env.IMPORT_TEST_BUILD
  ? pathToFileURL(process.env.IMPORT_TEST_BUILD.replace(/\/$/, '') + '/')
  : new URL('../dist/', import.meta.url);
const loadBuild = (path) => import(new URL(path, buildRoot).href);
const { Permission } = await loadBuild('permissions/entities/permission.entity.js');
const { PermissionsService } = await loadBuild('permissions/permissions.service.js');
const { Product } = await loadBuild('product/entities/product.entity.js');
const { ProductImport } = await loadBuild('product/entities/product-import.entity.js');
const { Inventory } = await loadBuild('inventory/entities/inventory.entity.js');
const { Category } = await loadBuild('categories/entities/category.entity.js');
const { StockMovement } = await loadBuild('stock-movement/entities/stock-movement.entity.js');
const { Organization } = await loadBuild('organization/entities/organization.entity.js');
const { User } = await loadBuild('users/user.Entity.js');
const { ProductService } = await loadBuild('product/product.service.js');
const { ProductController } = await loadBuild('product/product.controller.js');
const { UsersService } = await loadBuild('users/users.service.js');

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
  description: '',
  vat_rate: 20,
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
      Permission,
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
    undefined,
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
      { provide: getRepositoryToken(User), useValue: users },
      { provide: PermissionsService, useValue: new PermissionsService(db.getRepository(Permission), users) },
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
  const categoryCount = await db.getRepository(Category).count();
  const valid = await post('preview', {
    rows: [{ ...row, category: categoryA.name }],
  });
  assert.equal(valid.status, 201, JSON.stringify(valid.body));
  assert.equal(valid.body.canImport, true);
  assert.equal(valid.body.rows[0].categoryWillBeCreated, false);
  const foreign = await post('preview', {
    rows: [{ ...row, category: categoryB.name }],
  });
  assert.equal(foreign.status, 201);
  assert.equal(foreign.body.canImport, true);
  assert.equal(foreign.body.rows[0].categoryWillBeCreated, true);
  assert.equal(foreign.body.rows[0].errors.length, 0);
  assert.equal(await db.getRepository(Product).count(), count);
  assert.equal(await db.getRepository(Category).count(), categoryCount);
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
void test('inventory create permission is required before creating categories', async () => {
  const users = db.getRepository(User);
  const permissions = db.getRepository(Permission);
  const permission = await permissions.save({organization_id: orgA.id, role: 'cachier', section: 'inventory', create: false, view: true});
  const body = dto([{...row, category: 'Permission protected category'}]);
  await users.update(userA.id, {role: 'cachier'});
  try {
    for (const endpoint of ['preview', 'confirm']) {
      assert.equal((await post(endpoint, endpoint === 'preview' ? {rows: body.rows} : body)).status, 403);
    }
    assert.equal(await db.getRepository(Category).countBy({organization_id: orgA.id, name: body.rows[0].category}), 0);
    await permissions.update(permission.id, {create: true});
    assert.equal((await post('confirm', body)).status, 201);
    assert.equal(await db.getRepository(Category).countBy({organization_id: orgA.id, name: body.rows[0].category}), 1);
  } finally {
    await users.update(userA.id, {role: 'admin'});
    await permissions.delete(permission.id);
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
void test('confirmation recreates a category deleted after preview', async () => {
  const category = await db.getRepository(Category).save({ organization_id: orgA.id, name: 'Temporary' });
  const body = dto([{ ...row, category: category.name }]);
  assert.equal((await post('preview', { rows: body.rows })).body.rows[0].categoryWillBeCreated, false);
  await db.getRepository(Category).delete(category.id);
  const result = await post('confirm', body);
  assert.equal(result.status, 201, JSON.stringify(result.body));
  const replacement = await db.getRepository(Category).findOneByOrFail({ organization_id: orgA.id, name: category.name });
  assert.notEqual(replacement.id, category.id);
  const product = await db.getRepository(Product).findOneByOrFail({ id: result.body.productIds[0] });
  assert.equal(product.category_id, replacement.id);
});
void test('repeated names create one local category, preserve VAT/description, and retry once', async () => {
  const body = dto([
    { ...row, category: categoryB.name, vat_rate: 7, description: 'Mint tea' },
    { ...row, category: categoryB.name, name: 'Second tea' },
    { ...row, category: '', name: 'No category' },
  ]);
  const first = await post('confirm', body);
  assert.equal(first.status, 201, JSON.stringify(first.body));
  const local = await db.getRepository(Category).findOneByOrFail({organization_id: orgA.id, name: categoryB.name});
  assert.notEqual(local.id, categoryB.id);
  assert.equal(await db.getRepository(Category).countBy({organization_id: orgA.id, name: categoryB.name}), 1);
  const product = await db.getRepository(Product).findOneByOrFail({id: first.body.productIds[0]});
  assert.equal(product.category_id, local.id);
  assert.equal(product.vat_rate, 7);
  assert.equal(product.description, 'Mint tea');
  assert.equal((await db.getRepository(Product).findOneByOrFail({id: first.body.productIds[1]})).category_id, local.id);
  assert.equal((await db.getRepository(Product).findOneByOrFail({id: first.body.productIds[2]})).category_id, null);
  assert.deepEqual((await post('confirm', body)).body, first.body);
  const changed = {...body, rows: body.rows.map((r, i) => i === 0 ? {...r, vat_rate: 0} : r)};
  assert.equal((await post('confirm', changed)).status, 409);
});
void test('concurrent different imports share categories even with reversed input order', async () => {
  const names = ['Concurrent A', 'Concurrent B'];
  const first = dto(names.map(category => ({...row, category})));
  const second = dto([...names].reverse().map(category => ({...row, category})));
  const results = await Promise.all([post('confirm', first), post('confirm', second)]);
  for (const result of results) assert.equal(result.status, 201, JSON.stringify(result.body));
  for (const name of names) assert.equal(await db.getRepository(Category).countBy({organization_id: orgA.id, name}), 1);
});
void test('stock movement failure rolls back categories, products and receipt; same key can then retry', async () => {
  const body = dto([{ ...row, category: 'Rollback category', stock_quantity: 13 }]);
  const count = await db.getRepository(Product).count();
  await db.query(
    `ALTER TABLE "${schema}".stock_movements ADD CONSTRAINT test_reject_quantity CHECK (quantity <> 13)`,
  );
  try {
    await assert.rejects(service.confirmImport(body, orgA.id, userA.id));
    assert.equal(await db.getRepository(Category).countBy({organization_id: orgA.id, name: 'Rollback category'}), 0);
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
