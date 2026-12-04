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
import { Refund } from '../src/sales/entities/refund.entity.js';
import { StockMovement } from '../src/stock-movement/entities/stock-movement.entity.js';

/**
 * Refunds.
 *
 * A refund must put the goods back in stock, take the money out of the cash
 * drawer, never pay back more than the sale total, and never run twice.
 *
 * Runs against a real Postgres in a throwaway schema (DB_HOST, DB_PORT,
 * DB_USERNAME, DB_PASSWORD, DB_NAME), like app.e2e-spec.ts.
 */
describe('refunds', () => {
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
  const inventoryIds = new Map<number, number>();
  const sessionIds = new Map<number, number>();

  const as = (org = 1) =>
    request.agent(app.getHttpServer()).set('Cookie', cookies.get(org)!);

  const newProduct = (stock = 100, price = '10', org = 1) =>
    db.getRepository(Product).save({
      inventory_id: inventoryIds.get(org)!,
      name: 'Item ' + randomUUID().slice(0, 8),
      stock_quantity: stock,
      purchase_price: '4',
      selling_price: price,
    });

  /** Rings up a sale and returns its database id and order number. */
  async function sell(
    items: { product_id: number; quantity: number }[],
    paid: number,
    method: 'cash' | 'tpe' = 'cash',
    org = 1,
  ) {
    const res = await as(org)
      .post('/sales')
      .send({
        request_id: randomUUID(),
        caisse_session_id: sessionIds.get(org),
        payment_method: method,
        items,
        payment_amount: paid,
      })
      .expect(201);
    return { id: res.body.dbId as number, order: res.body.receipt_number as string };
  }

  const refund = (id: number | string, body: Record<string, unknown> = {}, org = 1) =>
    as(org).post(`/sales/${id}/refund`).send(body);

  const stockOf = async (productId: number) =>
    (await db.getRepository(Product).findOneByOrFail({ id: productId })).stock_quantity;

  const cash = async (org = 1) =>
    Number((await as(org).get('/caisse/sessions/active').expect(200)).body.expected_balance);

  const statusOf = async (saleId: number) =>
    (await db.getRepository(Sale).findOneByOrFail({ id: saleId })).status;

  const refundRows = (saleId: number) => db.getRepository(Refund).countBy({ sale_id: saleId });

  const returnMovements = (saleId: number) =>
    db.getRepository(StockMovement).find({
      where: { reference_id: String(saleId), type: 'return' as never },
      order: { id: 'ASC' },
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
        email: `refund-${org}@example.invalid`,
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
      const inventory = await db
        .getRepository(Inventory)
        .save({ organization_id: org, name: 'Shop', city: 'Fes' });
      inventoryIds.set(org, inventory.id);
      const session = await as(org)
        .post('/caisse/sessions')
        .send({ opening_balance: 1000 })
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

  it('a full refund puts the goods back in stock and the cash back out of the drawer', async () => {
    const a = await newProduct(50, '10');
    const b = await newProduct(20, '5');
    const sale = await sell(
      [
        { product_id: a.id, quantity: 3 },
        { product_id: b.id, quantity: 2 },
      ],
      100,
    ); // total 3*10 + 2*5 = 40
    expect(await stockOf(a.id)).toBe(47);
    expect(await stockOf(b.id)).toBe(18);
    const cashAfterSale = await cash();

    const res = await refund(sale.id, { reason: 'Damaged' }).expect(201);

    expect(res.body).toMatchObject({
      sale_status: 'refunded',
      stock_restored: true,
      cash_returned: 40,
      remaining_refundable: 0,
      refund: { amount: 40, reason: 'Damaged' },
    });
    expect(await stockOf(a.id)).toBe(50);
    expect(await stockOf(b.id)).toBe(20);
    expect(await cash()).toBe(cashAfterSale - 40);
    expect(await statusOf(sale.id)).toBe('refunded');
    expect(await refundRows(sale.id)).toBe(1);
    const movements = await returnMovements(sale.id);
    expect(movements.map((m) => [m.product_id, m.quantity]).sort()).toEqual(
      [[a.id, 3], [b.id, 2]].sort(),
    );
  });

  it('works by order number as well as by id', async () => {
    const p = await newProduct(10, '10');
    const sale = await sell([{ product_id: p.id, quantity: 1 }], 10);
    await refund(sale.order).expect(201);
    expect(await stockOf(p.id)).toBe(10);
  });

  it('refuses a second refund and changes nothing', async () => {
    const p = await newProduct(10, '10');
    const sale = await sell([{ product_id: p.id, quantity: 4 }], 40);
    await refund(sale.id).expect(201);
    const stock = await stockOf(p.id);
    const drawer = await cash();

    await refund(sale.id).expect(400);

    expect(await stockOf(p.id)).toBe(stock);
    expect(await cash()).toBe(drawer);
    expect(await refundRows(sale.id)).toBe(1);
    expect(await returnMovements(sale.id)).toHaveLength(1);
  });

  it('parallel refunds of the same sale succeed exactly once', async () => {
    const p = await newProduct(10, '10');
    const sale = await sell([{ product_id: p.id, quantity: 5 }], 50);
    const drawer = await cash();

    const responses = await Promise.all(Array.from({ length: 6 }, () => refund(sale.id)));

    expect(responses.map((r) => r.status).sort()).toEqual([201, 400, 400, 400, 400, 400]);
    expect(await stockOf(p.id)).toBe(10); // 10 - 5 + 5, restored once
    expect(await cash()).toBe(drawer - 50);
    expect(await refundRows(sale.id)).toBe(1);
  });

  it('never refunds more than the sale total', async () => {
    const p = await newProduct(10, '10');
    const sale = await sell([{ product_id: p.id, quantity: 2 }], 20);
    const stock = await stockOf(p.id);
    const drawer = await cash();

    const res = await refund(sale.id, { amount: 999999 }).expect(400);
    expect(res.body.message).toMatch(/between/);
    await refund(sale.id, { amount: 20.01 }).expect(400);

    expect(await stockOf(p.id)).toBe(stock);
    expect(await cash()).toBe(drawer);
    expect(await statusOf(sale.id)).toBe('paid');
    expect(await refundRows(sale.id)).toBe(0);
  });

  it('partial refunds are money only and are capped by the remaining amount', async () => {
    const p = await newProduct(100, '10');
    const sale = await sell([{ product_id: p.id, quantity: 5 }], 50); // total 50
    const stock = await stockOf(p.id);
    const drawer = await cash();

    const first = await refund(sale.id, { amount: 20 }).expect(201);
    expect(first.body).toMatchObject({
      sale_status: 'paid',
      stock_restored: false,
      cash_returned: 20,
      remaining_refundable: 30,
    });
    expect(await statusOf(sale.id)).toBe('paid');
    expect(await stockOf(p.id)).toBe(stock); // goods did not come back
    expect(await cash()).toBe(drawer - 20);

    await refund(sale.id, { amount: 40 }).expect(400); // only 30 left
    expect(await cash()).toBe(drawer - 20);

    const last = await refund(sale.id, { amount: 30 }).expect(201);
    expect(last.body).toMatchObject({ sale_status: 'refunded', remaining_refundable: 0 });
    expect(await statusOf(sale.id)).toBe('refunded');
    expect(await stockOf(p.id)).toBe(stock); // still money only
    expect(await cash()).toBe(drawer - 50);
    expect(await refundRows(sale.id)).toBe(2);

    await refund(sale.id, { amount: 1 }).expect(400);
    await refund(sale.id).expect(400);
  });

  it('refunding with no amount after a partial refund pays back only what is left', async () => {
    const p = await newProduct(100, '10');
    const sale = await sell([{ product_id: p.id, quantity: 5 }], 50);
    const drawer = await cash();
    await refund(sale.id, { amount: 15 }).expect(201);
    const rest = await refund(sale.id).expect(201);
    expect(rest.body.refund.amount).toBe(35);
    expect(await cash()).toBe(drawer - 50);
    expect(await statusOf(sale.id)).toBe('refunded');
  });

  it('validates the request body', async () => {
    const p = await newProduct(10, '10');
    const sale = await sell([{ product_id: p.id, quantity: 1 }], 10);
    await refund(sale.id, { amount: 0 }).expect(400);
    await refund(sale.id, { amount: -5 }).expect(400);
    await refund(sale.id, { amount: 1.234 }).expect(400);
    await refund(sale.id, { reason: 'x'.repeat(256) }).expect(400);
    await refund(sale.id, { surprise: true }).expect(400);
    expect(await refundRows(sale.id)).toBe(0);
    await refund(999999999).expect(404);
  });

  it('still refunds when a product was deleted after the sale', async () => {
    const kept = await newProduct(10, '10');
    const gone = await newProduct(10, '10');
    const sale = await sell(
      [
        { product_id: kept.id, quantity: 1 },
        { product_id: gone.id, quantity: 1 },
      ],
      20,
    );
    await as(1).delete(`/product/${gone.id}`).expect(200);

    await refund(sale.id).expect(201);

    expect(await stockOf(kept.id)).toBe(10);
    expect(await statusOf(sale.id)).toBe('refunded');
  });

  it('another organization cannot refund your sale', async () => {
    const p = await newProduct(10, '10');
    const sale = await sell([{ product_id: p.id, quantity: 1 }], 10);
    const stock = await stockOf(p.id);
    await refund(sale.id, {}, 2).expect(404);
    expect(await stockOf(p.id)).toBe(stock);
    expect(await statusOf(sale.id)).toBe('paid');
    expect(await refundRows(sale.id)).toBe(0);
  });

  // The drawer tests use organization 2 and run last because they close sessions.
  it('card (TPE) refunds restock but never touch the drawer, even with no open session', async () => {
    const p = await newProduct(10, '10', 2);
    const sale = await sell([{ product_id: p.id, quantity: 2 }], 20, 'tpe', 2);
    const drawer = await cash(2);

    const res = await refund(sale.id, {}, 2).expect(201);

    expect(res.body).toMatchObject({ stock_restored: true, cash_returned: 0 });
    expect(await stockOf(p.id)).toBe(10);
    expect(await cash(2)).toBe(drawer);
  });

  it('a cash refund comes out of the CURRENT open session and needs one to be open', async () => {
    const p = await newProduct(10, '10', 2);
    const sale = await sell([{ product_id: p.id, quantity: 2 }], 20, 'cash', 2);
    const oldSession = sessionIds.get(2)!;

    // Close the drawer the sale was rung up in.
    await as(2).patch(`/caisse/sessions/${oldSession}/close`).send({ closing_balance: 0 }).expect(200);

    // No open session: the refund is refused and nothing changes.
    const refused = await refund(sale.id, {}, 2).expect(409);
    expect(refused.body.message).toMatch(/open a caisse session/i);
    expect(await stockOf(p.id)).toBe(8);
    expect(await statusOf(sale.id)).toBe('paid');
    expect(await refundRows(sale.id)).toBe(0);

    // Open a new session; the refund now takes the cash from it.
    const next = await as(2).post('/caisse/sessions').send({ opening_balance: 500 }).expect(201);
    sessionIds.set(2, next.body.id);
    const res = await refund(sale.id, {}, 2).expect(201);

    expect(res.body.cash_returned).toBe(20);
    expect(await cash(2)).toBe(480);
    expect(await stockOf(p.id)).toBe(10);
  });
});
