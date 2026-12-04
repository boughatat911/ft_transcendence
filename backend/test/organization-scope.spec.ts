import 'reflect-metadata';
import { describe, it, expect, vi } from 'vitest';
import { NotFoundException } from '@nestjs/common';
import type { DataSource, Repository } from 'typeorm';
import { GUARDS_METADATA } from '@nestjs/common/constants.js';

vi.mock('../src/categories/entities/category.entity.js', () => ({
  Category: class Category {},
}));
vi.mock('../src/organization/entities/organization.entity.js', () => ({
  Organization: class Organization {},
}));
vi.mock('../src/inventory/entities/inventory.entity.js', () => ({
  Inventory: class Inventory {},
}));
vi.mock('../src/product/entities/product.entity.js', () => ({
  Product: class Product {},
}));
vi.mock('../src/stock-movement/entities/stock-movement.entity.js', () => ({
  StockMovement: class StockMovement {},
  StockMovementType: {
    ADJUSTMENT: 'adjustment',
    SALE: 'sale',
    PURCHASE: 'purchase',
  },
}));
vi.mock('../src/purchase/entities/purchase.entity.js', () => ({
  Purchase: class Purchase {},
  PurchaseStatus: {
    PENDING: 'pending',
    RECEIVED: 'received',
    CANCELLED: 'cancelled',
  },
}));
vi.mock('../src/purchase/entities/purchase-item.entity.js', () => ({
  PurchaseItem: class PurchaseItem {},
}));
vi.mock('../src/purchase/entities/supplier.entity.js', () => ({
  Supplier: class Supplier {},
}));
vi.mock('../src/sales/entities/sale.entity.js', () => ({
  Sale: class Sale {},
  SaleStatus: { PAID: 'paid' },
}));
vi.mock('../src/sales/entities/sale-item.entity.js', () => ({
  SaleItem: class SaleItem {},
}));
vi.mock('../src/sales/entities/payment.entity.js', () => ({
  Payment: class Payment {},
}));
vi.mock('../src/caisse/entities/caisse-session.entity.js', () => ({
  CaisseSession: class CaisseSession {},
}));
vi.mock('../src/expenses/entities/expense.entity.js', () => ({
  Expense: class Expense {},
}));
vi.mock('../src/users/users.service.js', () => ({
  UsersService: class UsersService {},
}));
vi.mock('../src/users/users.module.js', () => ({
  UsersModule: class UsersModule {},
}));

import { CategoriesService } from '../src/categories/categories.service.js';
import { CategoriesController } from '../src/categories/categories.controller.js';
import { PurchaseService } from '../src/purchase/purchase.service.js';
import { PurchaseController } from '../src/purchase/purchase.controller.js';
import { SalesService } from '../src/sales/sales.service.js';
import { SalesController } from '../src/sales/sales.controller.js';
import { StockMovementService } from '../src/stock-movement/stock-movement.service.js';
import { StockMovementController } from '../src/stock-movement/stock-movement.controller.js';
import { ExpensesService } from '../src/expenses/expenses.service.js';
import { ExpensesController } from '../src/expenses/expenses.controller.js';
import { AuthGuard } from '../src/users/Guards/auth.guards.js';
import { PaymentMethod } from '../src/sales/payment-method.js';
import { StockMovementType } from '../src/stock-movement/entities/stock-movement.entity.js';
import { Product } from '../src/product/entities/product.entity.js';
import { StockMovement } from '../src/stock-movement/entities/stock-movement.entity.js';
import type { UsersService } from '../src/users/users.service.js';
import type { Category } from '../src/categories/entities/category.entity.js';
import type { Organization } from '../src/organization/entities/organization.entity.js';
import type { Supplier } from '../src/purchase/entities/supplier.entity.js';
import type { Purchase } from '../src/purchase/entities/purchase.entity.js';
import type { Sale } from '../src/sales/entities/sale.entity.js';
import type { Expense } from '../src/expenses/entities/expense.entity.js';
import type { ExpenseCategory } from '../src/expenses/entities/expense-category.entity.js';
import type { CostCenter } from '../src/expenses/entities/cost-center.entity.js';

function builder() {
  return {
    setLock: vi.fn().mockReturnThis(),
    innerJoin: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    andWhere: vi.fn().mockReturnThis(),
    addSelect: vi.fn().mockReturnThis(),
    getOne: vi.fn().mockResolvedValue(null),
    getMany: vi.fn().mockResolvedValue([]),
  };
}
function repository() {
  return {
    find: vi.fn().mockResolvedValue([]),
    findOne: vi.fn().mockResolvedValue(null),
    findAndCount: vi.fn().mockResolvedValue([[], 0]),
    create: vi.fn((data) => data),
    save: vi.fn(async (data) => data),
    remove: vi.fn(),
  };
}
const users = () =>
  ({
    getOrganizationId: vi.fn().mockResolvedValue(2),
  }) as unknown as UsersService;
const payload = { id: 42, usertype: 'admin' };

describe('remaining controllers require authentication and resolve organization', () => {
  for (const controller of [
    CategoriesController,
    PurchaseController,
    SalesController,
    StockMovementController,
    ExpensesController,
  ]) {
    it(`${controller.name} protects all routes`, () => {
      expect(Reflect.getMetadata(GUARDS_METADATA, controller)).toContain(
        AuthGuard,
      );
    });
  }
  it('supplier creation ignores client organization and uses authenticated membership', async () => {
    const service = { createSupplier: vi.fn() };
    const controller = new PurchaseController(
      users(),
      service as unknown as PurchaseService,
    );
    const dto = { name: 'Supplier', organization_id: 99 };
    await controller.createSupplier(dto, payload);
    expect(service.createSupplier).toHaveBeenCalledWith(dto, 2);
  });
  it('checkout forwards organization and actual actor', async () => {
    const service = { create: vi.fn() };
    const controller = new SalesController(
      service as unknown as SalesService,
      users(),
    );
    const dto = {
      caisse_session_id: 1,
      items: [{ product_id: 1, quantity: 1 }],
      payment_method: PaymentMethod.CASH,
      payment_amount: 10,
    };
    await controller.create(dto, payload);
    expect(service.create).toHaveBeenCalledWith(dto, 2, 42);
  });
});

describe('categories', () => {
  it('scopes listing and blocks foreign modifications', async () => {
    const repo = repository();
    const service = new CategoriesService(
      repo as unknown as Repository<Category>,
      {} as Repository<Organization>,
    );
    await service.findAll(2);
    expect(repo.find).toHaveBeenCalledWith(
      expect.objectContaining({ where: { organization_id: 2 } }),
    );
    await expect(
      service.update(10, { name: 'changed' }, 2),
    ).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.remove(10, 2)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(repo.findOne).toHaveBeenCalledWith({
      where: { id: 10, organization_id: 2 },
    });
    expect(repo.save).not.toHaveBeenCalled();
    expect(repo.remove).not.toHaveBeenCalled();
  });
});

describe('purchases', () => {
  it('scopes supplier/purchase lists and rejects a foreign supplier before creating a purchase', async () => {
    const suppliers = repository();
    const purchases = repository();
    const org = { findOne: vi.fn().mockResolvedValue({ id: 2 }) };
    const db = { transaction: vi.fn() };
    const service = new PurchaseService(
      db as unknown as DataSource,
      suppliers as unknown as Repository<Supplier>,
      purchases as unknown as Repository<Purchase>,
      org as unknown as Repository<Organization>,
    );
    await service.findSuppliers(2);
    await service.findPurchases(2);
    for (const repo of [suppliers, purchases])
      expect(repo.find).toHaveBeenCalledWith(
        expect.objectContaining({ where: { organization_id: 2 } }),
      );
    await expect(
      service.createPurchase({ supplier_id: 11, organization_id: 1 }, 2, 42),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(suppliers.findOne).toHaveBeenCalledWith({
      where: { id: 11, organization_id: 2 },
    });
    expect(db.transaction).not.toHaveBeenCalled();
  });
  it('blocks adding items to a foreign purchase before changing stock', async () => {
    const purchases = repository();
    const manager = { getRepository: vi.fn().mockReturnValue(purchases) };
    const db = {
      transaction: async (callback: (manager: unknown) => unknown) =>
        callback(manager),
    };
    const service = new PurchaseService(
      db as unknown as DataSource,
      {} as Repository<Supplier>,
      {} as Repository<Purchase>,
      {} as Repository<Organization>,
    );
    await expect(
      service.addItem(8, { product_id: 3, quantity: 1, unit_price: 5 }, 2, 42),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(purchases.findOne).toHaveBeenCalledWith({
      where: { id: 8, organization_id: 2 },
    });
    expect(purchases.save).not.toHaveBeenCalled();
  });
});

describe('stock movements', () => {
  it('does not reveal movements for a foreign product', async () => {
    const products = repository();
    const movements = repository();
    const service = new StockMovementService(
      {} as DataSource,
      movements as unknown as Repository<StockMovement>,
      products as unknown as Repository<Product>,
    );
    await expect(service.findByProduct(3, 2)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(products.findOne).toHaveBeenCalledWith({
      where: { id: 3, inventory: { organization_id: 2 } },
    });
    expect(movements.find).not.toHaveBeenCalled();
  });
  it('filters locked writes and records authenticated actor instead of body user_id', async () => {
    const query = builder();
    query.getOne.mockResolvedValue({ stock_quantity: 5 });
    const products = { ...repository(), createQueryBuilder: () => query };
    const movements = repository();
    const manager = {
      getRepository: (entity: unknown) =>
        entity === Product ? products : movements,
    };
    const db = {
      transaction: async (callback: (manager: unknown) => unknown) =>
        callback(manager),
    };
    const service = new StockMovementService(
      db as unknown as DataSource,
      movements as unknown as Repository<StockMovement>,
      products as unknown as Repository<Product>,
    );
    await service.create(
      3,
      { quantity: 1, type: StockMovementType.ADJUSTMENT, user_id: 999 },
      2,
      42,
    );
    expect(query.andWhere).toHaveBeenCalledWith(
      'inventory.organization_id = :organizationId',
      { organizationId: 2 },
    );
    expect(movements.create).toHaveBeenCalledWith(
      expect.objectContaining({ user_id: 42, product_id: 3 }),
    );
    query.getOne.mockResolvedValue(null);
    products.save.mockClear();
    await expect(
      service.create(
        3,
        { quantity: 1, type: StockMovementType.ADJUSTMENT },
        2,
        42,
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(products.save).not.toHaveBeenCalled();
  });
});

describe('sales', () => {
  it('scopes sales lists and receipt lookup', async () => {
    const repo = repository();
    const service = new SalesService(
      {} as DataSource,
      repo as unknown as Repository<Sale>,
    );
    await service.findAll(2, 1, 5);
    expect(repo.findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { organization_id: 2, caisse_session_id: 5 },
      }),
    );
    await expect(service.findOne(7, 2)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(repo.findOne).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 7, organization_id: 2 } }),
    );
  });
  it('scopes idempotency locks and rejects a foreign session before any writes', async () => {
    const query = builder();
    const repo = { ...repository(), createQueryBuilder: () => query };
    const manager = { query: vi.fn(), getRepository: () => repo };
    const db = {
      transaction: async (callback: (manager: unknown) => unknown) =>
        callback(manager),
    };
    const service = new SalesService(
      db as unknown as DataSource,
      repo as unknown as Repository<Sale>,
    );
    const dto = {
      request_id: 'same-request',
      caisse_session_id: 5,
      items: [{ product_id: 3, quantity: 1 }],
      payment_method: PaymentMethod.CASH,
      payment_amount: 10,
    };
    for (const org of [1, 2]) {
      await expect(service.create(dto, org, 42)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(manager.query).toHaveBeenCalledWith(expect.any(String), [
        org + ':same-request',
      ]);
      expect(query.where).toHaveBeenCalledWith(
        'sale.organization_id = :organization',
        { organization: org },
      );
      expect(query.andWhere).toHaveBeenCalledWith(
        'session.organization_id = :organizationId',
        { organizationId: org },
      );
    }
    expect(repo.save).not.toHaveBeenCalled();
  });
});

describe('expenses', () => {
  it('returns only the current organization expenses', async () => {
    const repo = repository();
    repo.find.mockResolvedValue([{ id: 1, organizationId: 2, note: 'local' }]);
    const service = new ExpensesService(
      repo as unknown as Repository<Expense>,
      repository() as unknown as Repository<ExpenseCategory>,
      repository() as unknown as Repository<CostCenter>,
    );
    await expect(service.findAll(2, {})).resolves.toEqual([{ id: 1, organizationId: 2, note: 'local' }]);
    expect(repo.find).toHaveBeenCalledWith(
      expect.objectContaining({ where: { organizationId: 2 } }),
    );
  });
});
