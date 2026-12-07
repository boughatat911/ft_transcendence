import cookieParser from 'cookie-parser';
import { JwtService } from '@nestjs/jwt';
import { User } from '../src/users/user.Entity.js';
import { userType } from '../src/utils/enums.js';
import { randomUUID } from 'node:crypto';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { Organization } from '../src/organization/entities/organization.entity.js';
import { Supplier } from '../src/inventory/entities/supplier.entity.js';
import { Purchase } from '../src/purchases/entities/purchase.entity.js';
import { PurchaseStatus } from '../src/utils/enums.js';
import { InventoryService } from '../src/inventory/inventory.service.js';
import { Inventory } from '../src/inventory/entities/inventory.entity.js';
import { Product } from '../src/product/entities/product.entity.js';

describe('inventory and caisse', () => {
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
  let productId: number;
  let foreignProductId: number;
  const cookies = new Map<number, string>();
  const authenticated = (organizationId = 1) =>
    request
      .agent(app.getHttpServer())
      .set('Cookie', cookies.get(organizationId)!);

  beforeAll(async () => {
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
    const db = app.get(DataSource);
    for (const organization_id of [1, 2]) {
      const user = await db.getRepository(User).save({
        email: `test-${organization_id}@example.invalid`,
        password: 'fixture-only-not-used-for-login',
        role: userType.ADMIN,
        isAccountVerified: true,
      });
      await db.getRepository(Organization).save({
        id: organization_id,
        organization_name: `Organization ${organization_id}`,
        ownerUserId: user.id,
      });
      await db.getRepository(User).update(user.id, { organization_id });
      const token = await app
        .get(JwtService)
        .signAsync({ id: user.id, usertype: user.role });
      cookies.set(organization_id, `accessToken=${token}`);
      const inventories =
        organization_id === 1
          ? await Promise.all(
              Array.from({ length: 8 }, () =>
                app.get(InventoryService).getCurrent(organization_id),
              ),
            )
          : [
              await db
                .getRepository(Inventory)
                .save({ organization_id, name: 'Shop', city: 'Fes' }),
            ];
      expect(new Set(inventories.map((inventory) => inventory.id)).size).toBe(
        1,
      );
      const inventory = inventories[0];
      const product = await db.getRepository(Product).save({
        inventory_id: inventory.id,
        name: 'Example',
        stock_quantity: 3,
        purchase_price: '40',
        selling_price: '80',
      });
      if (organization_id === 1) productId = product.id;
      else foreignProductId = product.id;
    }
  });

  afterAll(async () => {
    await app?.close();
    if (admin.isInitialized) {
      await admin.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
      await admin.destroy();
    }
  });

  it('requires login and isolates a second authenticated organization', async () => {
    for (const path of [
      '/inventory',
      '/product',
      '/categories',
      '/suppliers',
      '/purchases',
      '/sales',
      '/expenses',
    ]) {
      await request(app.getHttpServer()).get(path).expect(401);
    }
    const second = authenticated(2);
    const list = await second.get('/product').expect(200);
    expect(list.body.data.map((product: Product) => product.id)).toEqual([
      foreignProductId,
    ]);
    await second.get('/product/' + productId).expect(404);
    const warehouse = await second.get('/inventory/current').expect(200);
    expect(warehouse.body.organization_id).toBe(2);
  });

  it('returns one warehouse and enforces organization isolation', async () => {
    const api = authenticated();
    const db = app.get(DataSource);
    // The fixture warehouse already has products, so preserve it while testing reads.
    const responses = await Promise.all(
      Array.from({ length: 8 }, () =>
        api.get('/inventory/current').expect(200),
      ),
    );
    const id = responses[0].body.id;
    expect(responses.every((response) => response.body.id === id)).toBe(true);
    const list = await api.get('/inventory').expect(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].id).toBe(id);
    const foreign = await db
      .getRepository(Inventory)
      .findOneByOrFail({ organization_id: 2 });
    expect(foreign.id).not.toBe(id);
    await api.get('/inventory/' + foreign.id).expect(404);
    await expect(
      db
        .getRepository(Inventory)
        .save({ organization_id: 1, name: 'Second', city: '' }),
    ).rejects.toThrow();
  });

  it('assigns products to the current warehouse without a client-supplied ID', async () => {
    const api = authenticated();
    const current = await api.get('/inventory/current').expect(200);
    const created = await api
      .post('/product')
      .send({
        name: 'Automatic',
        purchase_price: 5,
        selling_price: 10,
      })
      .expect(201);
    expect(created.body.inventory_id).toBe(current.body.id);
    const db = app.get(DataSource);
    const foreign = await db
      .getRepository(Inventory)
      .findOneByOrFail({ organization_id: 2 });
    await api
      .post('/product')
      .send({
        name: 'Foreign',
        purchase_price: 5,
        selling_price: 10,
        inventory_id: foreign.id,
      })
      .expect(404);
    await api
      .patch('/product/' + created.body.id)
      .send({ inventory_id: foreign.id })
      .expect(404);
    await api.delete('/product/' + created.body.id).expect(200);
  });

  it('creates same-name products without codes and rejects the removed field', async () => {
    const api = authenticated();
    const body = { name: 'Same name', purchase_price: 5, selling_price: 10 };
    const first = await api.post('/product').send(body).expect(201);
    const second = await api.post('/product').send(body).expect(201);
    expect(first.body.id).not.toBe(second.body.id);
    expect(first.body).not.toHaveProperty('sku');
    const found = await api.get('/product?search=Same%20name').expect(200);
    expect(found.body.meta.total).toBe(2);
    expect(
      found.body.data.every(
        (product: Record<string, unknown>) => !('sku' in product),
      ),
    ).toBe(true);
    await api
      .post('/product')
      .send({ ...body, sku: 'REMOVED' })
      .expect(400);
    await api
      .patch('/product/' + first.body.id)
      .send({ sku: 'REMOVED' })
      .expect(400);
    await api.delete('/product/' + first.body.id).expect(200);
    await api.delete('/product/' + second.body.id).expect(200);
  });

  it('lists only local products and prevents editing another inventory', async () => {
    const api = authenticated();
    const list = await api.get('/product').expect(200);
    expect(list.body.data.map((p: Product) => p.id)).toEqual([productId]);
    await api
      .patch('/product/' + foreignProductId)
      .send({ name: 'changed' })
      .expect(404);
    const forged = await api.get('/product?organization_id=2').expect(200);
    expect(forged.body.data.map((p: Product) => p.id)).toEqual([productId]);
  });

  it('opens once, rejects foreign stock, gives change and reconciles the drawer', async () => {
    const api = authenticated();
    const active = await api.get('/caisse/sessions/active').expect(200);
    expect(active.text).toBe('null');
    const opens = await Promise.all(
      [1, 2].map(() =>
        api.post('/caisse/sessions').send({ opening_balance: 10 }),
      ),
    );
    expect(opens.map((r) => r.status).sort((a, b) => a - b)).toEqual([
      201, 409,
    ]);
    const id = opens.find((r) => r.status === 201)!.body.id;
    const sale = {
      caisse_session_id: id,
      payment_method: 'cash',
      payment_amount: 100,
      items: [{ product_id: productId, quantity: 1 }],
    };
    await api
      .post('/sales')
      .send({
        ...sale,
        items: [...sale.items, { product_id: foreignProductId, quantity: 1 }],
      })
      .expect(404);
    const cash = await api.post('/sales').send(sale).expect(201);
    expect(cash.body.change).toBe(20);
    await api
      .post('/sales')
      .send({ ...sale, payment_method: 'tpe', payment_amount: 80 })
      .expect(201);
    const closes = await Promise.all(
      [1, 2].map(() =>
        api
          .patch('/caisse/sessions/' + id + '/close')
          .send({ closing_balance: 90 }),
      ),
    );
    expect(closes.map((r) => r.status).sort((a, b) => a - b)).toEqual([
      200, 409,
    ]);
    const closed = closes.find((r) => r.status === 200)!.body;
    expect(Number(closed.expected_balance)).toBe(90);
    expect(Number(closed.difference)).toBe(0);
    await api.post('/sales').send(sale).expect(409);
    const product = await api.get('/product/' + productId).expect(200);
    expect(product.body.stock_quantity).toBe(1);
    await api.delete('/product/' + productId).expect(409);
    await api.get('/sales/' + cash.body.id).expect(200);
  });

  it('rejects missing, empty and invalid bulk changes', async () => {
    const api = authenticated();
    const body = { organization_id: 1, product_ids: [productId] };
    for (const changes of [undefined, null, [], {}]) {
      await api
        .patch('/product/bulk')
        .send({ ...body, changes })
        .expect(400);
    }
    await api
      .patch('/product/bulk')
      .send({ ...body, changes: { minimum_stock: 0 } })
      .expect(200);
  });

  it('rejects a second warehouse and validates category names', async () => {
    const api = authenticated();
    const inventory = {
      name: ' Warehouse ',
      city: ' Fes ',
    };
    await api
      .post('/inventory')
      .send({ ...inventory, name: '   ' })
      .expect(400);
    await api
      .post('/inventory')
      .send({ ...inventory, city: '   ' })
      .expect(400);
    await api.post('/inventory').send(inventory).expect(409);
    await api.post('/categories').send({ name: '   ' }).expect(400);
    const category = await api
      .post('/categories')
      .send({ name: ' Food ' })
      .expect(201);
    expect(category.body.name).toBe('Food');
    await api
      .patch('/categories/' + category.body.id)
      .send({ name: '   ' })
      .expect(400);
  });

  it('isolates supplier, purchase and receipt operations by organization', async () => {
    const api = authenticated();
    const db = app.get(DataSource);
    const supplier = await db
      .getRepository(Supplier)
      .save({ organization_id: 2, name: 'Foreign' });
    const purchase = await db.getRepository(Purchase).save({
      organization_id: 2,
      supplier_id: supplier.id,
      status: PurchaseStatus.PAID,
    });
    for (const [route, id] of [
      ['suppliers', supplier.id],
      ['purchases', purchase.id],
    ] as const) {
      const list = await api.get('/' + route).expect(200);
      expect(list.body).toEqual([]);
      const forged = await api
        .get('/' + route + '?organization_id=2')
        .expect(200);
      expect(forged.body).toEqual([]);
      await api.get('/' + route + '/' + id).expect(404);
    }
    const forgedSupplier = await api
      .post('/suppliers')
      .send({ organization_id: 2, name: 'Other' })
      .expect(201);
    expect(forgedSupplier.body.organization_id).toBe(1);
    await api
      .post('/purchases')
      .send({ organization_id: 2, supplier_id: supplier.id })
      .expect(404);
    const item = { product_id: foreignProductId, quantity: 2, unit_price: 5 };
    await api
      .post('/purchases/' + purchase.id + '/items')
      .send(item)
      .expect(404);
    const local = await api
      .post('/suppliers')
      .send({ organization_id: 1, name: 'Local' })
      .expect(201);
    const receipt = await api
      .post('/purchases')
      .send({
        organization_id: 1,
        supplier_id: local.body.id,
        status: 'received',
      })
      .expect(201);
    const items = '/purchases/' + receipt.body.id + '/items';
    await api.post(items).send(item).expect(404);
    const before = await db
      .getRepository(Product)
      .findOneByOrFail({ id: productId });
    await api
      .post(items)
      .send({ ...item, product_id: productId })
      .expect(201);
    const after = await db
      .getRepository(Product)
      .findOneByOrFail({ id: productId });
    expect(after.stock_quantity).toBe(before.stock_quantity + 2);
    const foreign = await db
      .getRepository(Product)
      .findOneByOrFail({ id: foreignProductId });
    expect(foreign.stock_quantity).toBe(3);
  });

  it('replays concurrent checkout requests once, including after closing the session', async () => {
    const api = authenticated();
    const db = app.get(DataSource);
    const before = await db
      .getRepository(Product)
      .findOneByOrFail({ id: productId });
    const session = await api
      .post('/caisse/sessions')
      .send({ opening_balance: 0 })
      .expect(201);
    const payload = {
      request_id: randomUUID(),
      caisse_session_id: session.body.id,
      items: [{ product_id: productId, quantity: 1 }],
      payment_method: 'cash',
      payment_amount: 100,
    };
    const [first, second] = await Promise.all([
      api.post('/sales').send(payload).expect(201),
      api.post('/sales').send(payload).expect(201),
    ]);
    expect(second.body).toEqual(first.body);
    const product = await db
      .getRepository(Product)
      .findOneByOrFail({ id: productId });
    expect(product.stock_quantity).toBe(before.stock_quantity - 1);
    await api
      .patch('/caisse/sessions/' + session.body.id + '/close')
      .send({ closing_balance: 80 })
      .expect(200);
    const replay = await api.post('/sales').send(payload).expect(201);
    expect(replay.body).toEqual(first.body);
    await api
      .post('/sales')
      .send({ ...payload, payment_amount: 110 })
      .expect(409);
    const list = await api
      .get('/sales?session_id=' + session.body.id)
      .expect(200);
    expect(list.body.data).toHaveLength(1);
    expect(list.body.data[0].checkout_result).toBeUndefined();
    expect(list.body.data[0].request_fingerprint).toBeUndefined();
  });

  it('persists expenses once and validates the accounting amounts', async () => {
    const api = authenticated();
    const expense = {
      id: randomUUID(),
      date: '2026-11-16',
      dueDate: '2026-11-16',
      receiptNumber: 'INV-1',
      supplier: 'Shop',
      note: '',
      categoryName: 'Rent',
      accountCode: '6131',
      isEquipment: false,
      usefulLifeYears: 0,
      amountHT: 100,
      vatRate: 20,
      vatAmount: 20,
      amountTTC: 120,
      vatDeductible: true,
      costAmount: 100,
      paymentStatus: 'paid',
      paymentMethod: 'cash',
      costBehavior: 'fixed',
      chargeType: 'direct',
      allocations: [
        {
          costCenterId: 'store',
          costCenterName: 'Store',
          percentage: 100,
          amount: 100,
        },
      ],
    };
    await api
      .post('/expenses')
      .send({ ...expense, amountTTC: 1 })
      .expect(400);
    const first = await api.post('/expenses').send(expense).expect(201);
    const again = await api.post('/expenses').send(expense).expect(201);
    expect(again.body).toEqual(first.body);
    await api
      .post('/expenses')
      .send({ ...expense, note: 'changed' })
      .expect(409);
    const saved = await api.get('/expenses').expect(200);
    expect(saved.body).toEqual([expense]);
    const db = app.get(DataSource);
    await db.getRepository('Expense').save({
      organization_id: 2,
      id: randomUUID(),
      data: { ...expense, note: 'foreign' },
    });
    const local = await api.get('/expenses').expect(200);
    expect(local.body).toEqual([expense]);
  });

  it('rolls back a received purchase if any item belongs to another organization', async () => {
    const api = authenticated();
    const db = app.get(DataSource);
    const supplier = await db
      .getRepository(Supplier)
      .findOneByOrFail({ organization_id: 1 });
    const before = await db
      .getRepository(Product)
      .findOneByOrFail({ id: productId });
    const count = await db.getRepository(Purchase).count();
    await api
      .post('/purchases')
      .send({
        organization_id: 1,
        supplier_id: supplier.id,
        status: 'received',
        items: [
          { product_id: productId, quantity: 2, unit_price: 10 },
          { product_id: foreignProductId, quantity: 2, unit_price: 10 },
        ],
      })
      .expect(404);
    expect(await db.getRepository(Purchase).count()).toBe(count);
    const after = await db
      .getRepository(Product)
      .findOneByOrFail({ id: productId });
    expect(after.stock_quantity).toBe(before.stock_quantity);
    await api
      .post('/purchases')
      .send({
        organization_id: 1,
        supplier_id: supplier.id,
        status: 'received',
        items: [{ product_id: productId, quantity: 2, unit_price: 10 }],
      })
      .expect(201);
    const updated = await db
      .getRepository(Product)
      .findOneByOrFail({ id: productId });
    expect(updated.stock_quantity).toBe(before.stock_quantity + 2);
  });
});
