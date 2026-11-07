import { randomUUID } from 'node:crypto';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { Organization } from '../src/organization/entities/organization.entity.js';
import { Supplier } from '../src/purchase/entities/supplier.entity.js';
import { Purchase, PurchaseStatus } from '../src/purchase/entities/purchase.entity.js';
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

  beforeAll(async () => {
    await admin.initialize();
    await admin.query(`CREATE SCHEMA "${schema}"`);
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider('TypeOrmModuleOptions')
      .useValue({ ...options, schema, autoLoadEntities: true, synchronize: true })
      .compile();
    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
    const db = app.get(DataSource);
    for (const organization_id of [1, 2]) {
      await db.getRepository(Organization).save({ id: organization_id, name: String(organization_id) });
      const inventory = await db.getRepository(Inventory).save({ organization_id, name: 'Shop', city: 'Fes' });
      const product = await db.getRepository(Product).save({
        inventory_id: inventory.id, name: 'Example', sku: 'sku',
        stock_quantity: 3, purchase_price: '40', selling_price: '80',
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

  it('lists only local products and prevents editing another inventory', async () => {
    const api = request(app.getHttpServer());
    const list = await api.get('/product').expect(200);
    expect(list.body.data.map((p: Product) => p.id)).toEqual([productId]);
    await api.patch('/product/' + foreignProductId).send({ name: 'changed' }).expect(404);
    await api.get('/product?organization_id=2').expect(400);
  });

  it('opens once, rejects foreign stock, gives change and reconciles the drawer', async () => {
    const api = request(app.getHttpServer());
    const active = await api.get('/caisse/sessions/active').expect(200);
    expect(active.text).toBe('null');
    const opens = await Promise.all([1, 2].map(() =>
      api.post('/caisse/sessions').send({ opening_balance: 10 })));
    expect(opens.map(r => r.status).sort((a, b) => a - b)).toEqual([201, 409]);
    const id = opens.find(r => r.status === 201)!.body.id;
    const sale = {
      caisse_session_id: id, payment_method: 'cash', payment_amount: 100,
      items: [{ product_id: productId, quantity: 1 }],
    };
    await api.post('/sales').send({
      ...sale, items: [...sale.items, { product_id: foreignProductId, quantity: 1 }],
    }).expect(404);
    const cash = await api.post('/sales').send(sale).expect(201);
    expect(cash.body.change).toBe(20);
    await api.post('/sales').send({ ...sale, payment_method: 'tpe', payment_amount: 80 }).expect(201);
    const closes = await Promise.all([1, 2].map(() =>
      api.patch('/caisse/sessions/' + id + '/close').send({ closing_balance: 90 })));
    expect(closes.map(r => r.status).sort((a, b) => a - b)).toEqual([200, 409]);
    const closed = closes.find(r => r.status === 200)!.body;
    expect(Number(closed.expected_balance)).toBe(90);
    expect(Number(closed.difference)).toBe(0);
    await api.post('/sales').send(sale).expect(409);
    const product = await api.get('/product/' + productId).expect(200);
    expect(product.body.stock_quantity).toBe(1);
    await api.delete('/product/' + productId).expect(409);
    await api.get('/sales/' + cash.body.id).expect(200);
  });

  it('rejects missing, empty and invalid bulk changes', async () => {
    const api = request(app.getHttpServer());
    const body = { organization_id: 1, product_ids: [productId] };
    for (const changes of [undefined, null, [], {}]) {
      await api.patch('/product/bulk').send({ ...body, changes }).expect(400);
    }
    await api.patch('/product/bulk').send({ ...body, changes: { minimum_stock: 0 } }).expect(200);
  });

  it('validates normalized inventory and category names', async () => {
    const api = request(app.getHttpServer());
    const inventory = { organization_id: 1, name: ' Warehouse ', city: ' Fes ' };
    await api.post('/inventory').send({ ...inventory, name: '   ' }).expect(400);
    await api.post('/inventory').send({ ...inventory, city: '   ' }).expect(400);
    const created = await api.post('/inventory').send(inventory).expect(201);
    expect(created.body).toMatchObject({ name: 'Warehouse', city: 'Fes' });
    await api.post('/categories').send({ name: '   ' }).expect(400);
    const category = await api.post('/categories').send({ name: ' Food ' }).expect(201);
    expect(category.body.name).toBe('Food');
    await api.patch('/categories/' + category.body.id).send({ name: '   ' }).expect(400);
  });

  it('isolates supplier, purchase and receipt operations by organization', async () => {
    const api = request(app.getHttpServer());
    const db = app.get(DataSource);
    const supplier = await db.getRepository(Supplier).save({ organization_id: 2, name: 'Foreign' });
    const purchase = await db.getRepository(Purchase).save({
      organization_id: 2, supplier_id: supplier.id, status: PurchaseStatus.RECEIVED,
    });
    for (const [route, id] of [['suppliers', supplier.id], ['purchases', purchase.id]] as const) {
      const list = await api.get('/' + route).expect(200);
      expect(list.body).toEqual([]);
      await api.get('/' + route + '?organization_id=2').expect(400);
      await api.get('/' + route + '/' + id).expect(404);
    }
    await api.post('/suppliers').send({ organization_id: 2, name: 'Other' }).expect(400);
    await api.post('/purchases').send({ organization_id: 2, supplier_id: supplier.id }).expect(400);
    const item = { product_id: foreignProductId, quantity: 2, unit_price: 5 };
    await api.post('/purchases/' + purchase.id + '/items').send(item).expect(404);
    const local = await api.post('/suppliers').send({ organization_id: 1, name: 'Local' }).expect(201);
    const receipt = await api.post('/purchases').send({
      organization_id: 1, supplier_id: local.body.id, status: 'received',
    }).expect(201);
    const items = '/purchases/' + receipt.body.id + '/items';
    await api.post(items).send(item).expect(404);
    const before = await db.getRepository(Product).findOneByOrFail({ id: productId });
    await api.post(items).send({ ...item, product_id: productId }).expect(201);
    const after = await db.getRepository(Product).findOneByOrFail({ id: productId });
    expect(after.stock_quantity).toBe(before.stock_quantity + 2);
    const foreign = await db.getRepository(Product).findOneByOrFail({ id: foreignProductId });
    expect(foreign.stock_quantity).toBe(3);
  });
});
