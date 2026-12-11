import 'reflect-metadata';
import { describe, it, expect, vi } from 'vitest';
import {
  ForbiddenException,
  NotFoundException,
  ValidationPipe,
} from '@nestjs/common';
import type { Repository, DataSource } from 'typeorm';

// Keep unit tests independent of database connections and entity metadata loading.
vi.mock('../src/inventory/entities/inventory.entity.js', () => ({
  Inventory: class Inventory {},
}));
vi.mock('../src/product/entities/product.entity.js', () => ({
  Product: class Product {},
}));
vi.mock('../src/categories/entities/category.entity.js', () => ({
  Category: class Category {},
}));
vi.mock('../src/organization/entities/organization.entity.js', () => ({
  Organization: class Organization {},
}));
vi.mock('../src/users/users.service.js', () => ({
  UsersService: class UsersService {},
}));

import { InventoryService } from '../src/inventory/inventory.service.js';
import { InventoryController } from '../src/inventory/inventory.controller.js';
import { ProductService } from '../src/product/product.service.js';
import { ProductController } from '../src/product/product.controller.js';
import { CreateInventoryDto } from '../src/inventory/dto/create-inventory.dto.js';
import type { Inventory } from '../src/inventory/entities/inventory.entity.js';
import type { Organization } from '../src/organization/entities/organization.entity.js';
import type { Product } from '../src/product/entities/product.entity.js';
import type { Category } from '../src/categories/entities/category.entity.js';
import type { UsersService } from '../src/users/users.service.js';

function setup() {
  const warehouses = [
    { id: 10, organization_id: 1 },
    { id: 20, organization_id: 2 },
  ];
  const inventoryRepo = {
    findOneBy: vi.fn(
      async (where) =>
        warehouses.find((w) => w.organization_id === where.organization_id) ??
        null,
    ),
    findOne: vi.fn(
      async ({ where }) =>
        warehouses.find(
          (w) =>
            w.id === where.id && w.organization_id === where.organization_id,
        ) ?? null,
    ),
    create: vi.fn((data) => data),
    save: vi.fn(async (data) => data),
  };
  const orgRepo = {
    existsBy: vi.fn(async () => true),
    findOneBy: vi.fn(async () => null),
  };
  const products = {
    findOne: vi.fn(async ({ where }) =>
      where.id === 100 && where.inventory.organization_id === 1
        ? { id: 100 }
        : null,
    ),
    createQueryBuilder: vi.fn(),
    create: vi.fn((data) => data),
    save: vi.fn(async (data) => data),
    update: vi.fn(),
    remove: vi.fn(),
  };
  const categories = { existsBy: vi.fn(async () => false) };
  const inventory = new InventoryService(
    inventoryRepo as unknown as Repository<Inventory>,
    orgRepo as unknown as Repository<Organization>,
    products as unknown as Repository<Product>,
  );
  const activityRepo = {
    create: vi.fn((data) => data),
    save: vi.fn(async (data) => data),
  };
  const product = new ProductService(
    products as unknown as Repository<Product>,
    inventoryRepo as unknown as Repository<Inventory>,
    categories as unknown as Repository<Category>,
    activityRepo as any,
    {} as DataSource,
    inventory,
  );
  return { inventory, product, inventoryRepo, orgRepo, products, categories };
}

describe('inventory organization isolation', () => {
  it('returns each organization warehouse without leaking request state', async () => {
    const { inventory } = setup();
    const [a, b] = await Promise.all([
      inventory.findAll(1),
      inventory.findAll(2),
    ]);
    expect(a.map((w) => w.id)).toEqual([10]);
    expect(b.map((w) => w.id)).toEqual([20]);
  });

  it('rejects foreign inventory reads and stats before querying products', async () => {
    const { inventory, products } = setup();
    await expect(inventory.findOne(10, 2)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    await expect(inventory.getStats(10, 2)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(products.createQueryBuilder).not.toHaveBeenCalled();
  });

  it('uses authenticated organization when creating a warehouse', async () => {
    const { inventory, inventoryRepo } = setup();
    const result = await inventory.create({ name: ' Shop ', city: ' Fes ' }, 3);
    expect(result).toMatchObject({
      name: 'Shop',
      city: 'Fes',
      organization_id: 3,
    });
    expect(inventoryRepo.save).toHaveBeenCalledOnce();
  });

  it('rejects nonexistent organizations before saving', async () => {
    const { inventory, orgRepo, inventoryRepo } = setup();
    orgRepo.existsBy.mockResolvedValue(false);
    await expect(
      inventory.create({ name: 'Shop', city: 'Fes' }, 9),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(inventoryRepo.save).not.toHaveBeenCalled();
  });

  it('does not accept organization_id in the creation body', async () => {
    const pipe = new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    });
    await expect(
      pipe.transform(
        { name: 'Shop', city: 'Fes', organization_id: 99 },
        {
          type: 'body',
          metatype: CreateInventoryDto,
        },
      ),
    ).rejects.toThrow();
    await expect(
      pipe.transform(
        { name: 'Shop', city: 'Fes' },
        {
          type: 'body',
          metatype: CreateInventoryDto,
        },
      ),
    ).resolves.toMatchObject({ name: 'Shop', city: 'Fes' });
  });

  it('controller resolves organization from user id and propagates missing membership', async () => {
    const { inventory } = setup();
    const users = { getOrganizationId: vi.fn(async () => 2) };
    const controller = new InventoryController(
      inventory,
      users as unknown as UsersService,
    );
    await expect(
      controller.getCurrent({ id: 42, usertype: 'admin' }),
    ).resolves.toMatchObject({ id: 20 });
    expect(users.getOrganizationId).toHaveBeenCalledWith(42);
    users.getOrganizationId.mockRejectedValue(new ForbiddenException());
    await expect(
      controller.findAll({ id: 42, usertype: 'admin' }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});

describe('product organization isolation', () => {
  it('rejects foreign product reads, updates and deletion', async () => {
    const { product, products } = setup();
    await expect(product.findOne(100, 2)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    await expect(
      product.update(100, { name: 'changed' }, 2, 1),
    ).rejects.toBeInstanceOf(NotFoundException);
    await expect(product.remove(100, 2, 1)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(products.update).not.toHaveBeenCalled();
    expect(products.remove).not.toHaveBeenCalled();
  });

  it('assigns new products to authenticated warehouse and rejects foreign references', async () => {
    const { product, products, categories } = setup();
    const dto = { name: 'Mouse', purchase_price: 5, selling_price: 10 };
    await expect(product.create(dto, 2, 1)).resolves.toMatchObject({
      inventory_id: 20,
    });
    products.save.mockClear();
    await expect(
      product.create({ ...dto, inventory_id: 10 }, 2, 1),
    ).rejects.toBeInstanceOf(NotFoundException);
    await expect(
      product.create({ ...dto, category_id: 9 }, 2, 1),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(categories.existsBy).toHaveBeenCalledWith({
      id: 9,
      organization_id: 2,
    });
    expect(products.save).not.toHaveBeenCalled();
  });

  it('passes authenticated organization instead of client query/body values', async () => {
    const service = { findAll: vi.fn(), bulkUpdate: vi.fn() };
    const users = { getOrganizationId: vi.fn(async () => 2) };
    const controller = new ProductController(
      service as unknown as ProductService,
      users as unknown as UsersService,
    );
    const payload = { id: 42, usertype: 'admin' };
    const query = { organization_id: 99 };
    await controller.findAll(query, payload);
    expect(service.findAll).toHaveBeenCalledWith(query, 2);
    const dto = {
      organization_id: 99,
      product_ids: [1],
      changes: { name: 'Changed' },
    };
    await controller.bulkUpdate(dto, payload);
    expect(service.bulkUpdate).toHaveBeenCalledWith(dto, 2, 42);
  });
});
