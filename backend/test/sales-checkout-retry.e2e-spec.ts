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
import { Sale } from '../src/sales/entities/sale.entity.js';

/**
 * Checkout retry safety.
 *
 * The till keeps a payment whose response was lost and sends it again with the
 * same request_id. The server must treat that as the same payment: one sale,
 * one stock deduction, one cash movement.
 *
 * Runs against a real Postgres in a throwaway schema (DB_HOST, DB_PORT,
 * DB_USERNAME, DB_PASSWORD, DB_NAME), like app.e2e-spec.ts.
 */
describe('checkout retry (idempotent payments)', () => {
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
  const productIds = new Map<number, number>();
  const sessionIds = new Map<number, number>();

  const as = (org = 1) =>
    request.agent(app.getHttpServer()).set('Cookie', cookies.get(org)!);

  const checkout = (
    body: Record<string, unknown>,
    org = 1,
  ): request.Test =>
    as(org)
      .post('/sales')
      .send({
        caisse_session_id: sessionIds.get(org),
        payment_method: 'cash',
        ...body,
      });

  const line = (quantity: number, org = 1) => ({
    product_id: productIds.get(org),
    quantity,
  });

  const stockOf = async (org = 1) =>
    (await db.getRepository(Product).findOneByOrFail({ id: productIds.get(org)! }))
      .stock_quantity;

  const expectedCash = async (org = 1) =>
    Number((await as(org).get('/caisse/sessions/active').expect(200)).body.expected_balance);

  const saleCount = (org = 1) =>
    db.getRepository(Sale).countBy({ organization_id: org });

  // Fresh stock and cash for every test so assertions are exact.
  async function resetTill(org = 1) {
    await db.getRepository(Product).update(productIds.get(org)!, { stock_quantity: 100 });
  }

  beforeAll(async () => {
    expect(process.env.DB_NAME, 'DB_NAME must point to a disposable database').toBeTruthy();
    await admin.initialize();
    await admin.query(`CREATE SCHEMA "${schema}"`);
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider('TypeOrmModuleOptions')
      .useValue({
        ...options,
        schema,
        autoLoadEntities: true,
        synchronize: true,
      })
      .compile();
    app = module.createNestApplication();
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
    db = app.get(DataSource);

    for (const org of [1, 2]) {
      const user = await db.getRepository(User).save({
        email: `retry-${org}@example.invalid`,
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
      const token = await app
        .get(JwtService)
        .signAsync({ id: user.id, usertype: user.role });
      cookies.set(org, `accessToken=${token}`);
      const inventory = await db
        .getRepository(Inventory)
        .save({ organization_id: org, name: 'Shop', city: 'Fes' });
      const product = await db.getRepository(Product).save({
        inventory_id: inventory.id,
        name: `Item ${org}`,
        stock_quantity: 100,
        purchase_price: '4',
        selling_price: '10',
      });
      productIds.set(org, product.id);
      const session = await as(org)
        .post('/caisse/sessions')
        .send({ opening_balance: 100 })
        .expect(201);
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

  beforeEach(async () => {
    await resetTill(1);
  });

  it('requires a valid request_id', async () => {
    await checkout({ items: [line(1)], payment_amount: 10 }).expect(400);
    await checkout({
      request_id: 'not-a-uuid',
      items: [line(1)],
      payment_amount: 10,
    }).expect(400);
  });

  it('retrying the same payment returns the saved sale and charges once', async () => {
    const request_id = randomUUID();
    const body = { request_id, items: [line(2)], payment_amount: 30 };
    const stockBefore = await stockOf();
    const cashBefore = await expectedCash();
    const salesBefore = await saleCount();

    const first = await checkout(body).expect(201);
    // The response was "lost": the till sends the very same payment again.
    const retry = await checkout(body).expect(201);

    expect(retry.body).toEqual(first.body);
    expect(retry.body.receipt_number).toBe(first.body.receipt_number);
    expect(await stockOf()).toBe(stockBefore - 2);
    // Cash counts the total (20), not the 30 handed over.
    expect(await expectedCash()).toBe(cashBefore + 20);
    expect(await saleCount()).toBe(salesBefore + 1);
  });

  it('treats the request_id case-insensitively and ignores line order', async () => {
    const extra = await db.getRepository(Product).save({
      inventory_id: (await db.getRepository(Product).findOneByOrFail({ id: productIds.get(1)! })).inventory_id,
      name: 'Second item',
      stock_quantity: 50,
      purchase_price: '1',
      selling_price: '5',
    });
    const request_id = randomUUID();
    const first = await checkout({
      request_id,
      items: [line(1), { product_id: extra.id, quantity: 1 }],
      payment_amount: 15,
    }).expect(201);
    const retry = await checkout({
      request_id: request_id.toUpperCase(),
      items: [{ product_id: extra.id, quantity: 1 }, line(1)],
      payment_amount: 15,
    }).expect(201);
    expect(retry.body.receipt_number).toBe(first.body.receipt_number);
  });

  it('rejects a reused request_id with different content and changes nothing', async () => {
    const request_id = randomUUID();
    await checkout({ request_id, items: [line(2)], payment_amount: 30 }).expect(201);
    const stockAfterFirst = await stockOf();
    const cashAfterFirst = await expectedCash();
    const salesAfterFirst = await saleCount();

    const variants: Record<string, unknown>[] = [
      { items: [line(3)], payment_amount: 30 },
      { items: [line(2)], payment_amount: 50 },
      { items: [line(2)], payment_amount: 30, discount: 1 },
      { items: [line(2)], payment_amount: 20, payment_method: 'tpe' },
    ];
    for (const variant of variants) {
      await checkout({ request_id, ...variant }).expect(409);
    }

    expect(await stockOf()).toBe(stockAfterFirst);
    expect(await expectedCash()).toBe(cashAfterFirst);
    expect(await saleCount()).toBe(salesAfterFirst);
  });

  it('parallel identical requests create exactly one sale', async () => {
    const request_id = randomUUID();
    const body = { request_id, items: [line(1)], payment_amount: 10 };
    const stockBefore = await stockOf();
    const cashBefore = await expectedCash();
    const salesBefore = await saleCount();

    const responses = await Promise.all(
      Array.from({ length: 8 }, () => checkout(body)),
    );

    expect(responses.map((r) => r.status)).toEqual(Array(8).fill(201));
    expect(new Set(responses.map((r) => r.body.receipt_number)).size).toBe(1);
    expect(await stockOf()).toBe(stockBefore - 1);
    expect(await expectedCash()).toBe(cashBefore + 10);
    expect(await saleCount()).toBe(salesBefore + 1);
  });

  it('parallel requests sharing one request_id but different carts: one wins, the rest conflict', async () => {
    const request_id = randomUUID();
    const responses = await Promise.all(
      [1, 2, 3, 4].map((quantity) =>
        checkout({ request_id, items: [line(quantity)], payment_amount: 100 }),
      ),
    );
    const statuses = responses.map((r) => r.status).sort();
    expect(statuses).toEqual([201, 409, 409, 409]);
  });

  it('a rejected attempt is not stored, so the same id can be used again', async () => {
    const request_id = randomUUID();
    await checkout({ request_id, items: [line(1000)], payment_amount: 100000 }).expect(400);
    expect(await db.getRepository(Sale).countBy({ request_id })).toBe(0);
    await checkout({ request_id, items: [line(1)], payment_amount: 10 }).expect(201);
  });

  it('retry still returns the saved sale after the caisse session was closed', async () => {
    // Use the second organization for this test so closing does not break the others.
    await resetTill(2);
    const request_id = randomUUID();
    const body = { request_id, items: [line(1, 2)], payment_amount: 10 };
    const first = await checkout(body, 2).expect(201);

    await as(2)
      .patch(`/caisse/sessions/${sessionIds.get(2)}/close`)
      .send({ closing_balance: 110 })
      .expect(200);

    const retry = await checkout(body, 2).expect(201);
    expect(retry.body.receipt_number).toBe(first.body.receipt_number);
    // A brand new payment on the closed session is still refused.
    await checkout({ request_id: randomUUID(), items: [line(1, 2)], payment_amount: 10 }, 2).expect(409);
  });

  it('another organization cannot replay or read your request_id', async () => {
    const request_id = randomUUID();
    const body = { request_id, items: [line(1)], payment_amount: 10 };
    await checkout(body, 1).expect(201);

    // Same id from org 2: its own product/session lookup applies, never org 1's result.
    const other = await as(2)
      .post('/sales')
      .send({
        ...body,
        payment_method: 'cash',
        caisse_session_id: sessionIds.get(1), // org 1's session, foreign to org 2
        items: [line(1, 1)], // org 1's product, foreign to org 2
      });
    expect(other.status).toBe(404);
    expect(other.body.receipt_number).toBeUndefined();
    // And org 1's sale is untouched: still exactly one row for this id.
    expect(await db.getRepository(Sale).countBy({ request_id })).toBe(1);
  });
});
