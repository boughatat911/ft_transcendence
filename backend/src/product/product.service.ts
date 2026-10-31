import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity.js';
import { Category } from '../categories/entities/category.entity.js';
import { Inventory } from '../inventory/entities/inventory.entity.js';
import { QueryFailedError, Repository } from 'typeorm';

import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { SearchProductsDto } from './dto/search-products.dto.js';
import {
  BulkProductChangesDto,
  BulkUpdateProductsDto,
} from './dto/bulk-update-products.dto.js';
import { DataSource } from 'typeorm';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Inventory)
    private readonly inventoryRepository: Repository<Inventory>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    private readonly dataSource: DataSource,
  ) {}
  async findAll(query: SearchProductsDto) {
    const sortColumns = {
      name: 'product.name',
      stock_quantity: 'product.stock_quantity',
      purchase_price: 'product.purchase_price',
      selling_price: 'product.selling_price',
      updated_at: 'product.updated_at',
    } as const;
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const builder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.inventory', 'inventory');

    if (query.inventory_id !== undefined) {
      builder.andWhere('product.inventory_id = :inventoryId', {
        inventoryId: query.inventory_id,
      });
    }

    if (query.organization_id !== undefined) {
      builder.andWhere('inventory.organization_id = :organizationId', {
        organizationId: query.organization_id,
      });
    }

    if (query.category_id !== undefined) {
      builder.andWhere('product.category_id = :categoryId', {
        categoryId: query.category_id,
      });
    }

    if (query.search) {
      builder.andWhere('(product.name ILIKE :search OR product.sku ILIKE :search)', {
        search: `%${query.search}%`,
      });
    }

    if (query.status === 'out_of_stock') {
      builder.andWhere('product.stock_quantity = 0');
    } else if (query.status === 'low_stock') {
      builder.andWhere(
        'product.stock_quantity > 0 AND product.stock_quantity <= product.minimum_stock',
      );
    } else if (query.status === 'in_stock') {
      builder.andWhere('product.stock_quantity > product.minimum_stock');
    }

    builder
      .orderBy(sortColumns[query.sort ?? 'updated_at'], query.order === 'asc' ? 'ASC' : 'DESC')
      .addOrderBy('product.id', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await builder.getManyAndCount();

    return {
      data,
      meta: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit),
      },
    };
  }
  async findOne(id: number) {
    const product = await this.productRepository.findOne({
      where: { id: id },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }
  async create(dto: CreateProductDto) {
    const product = this.productRepository.create({
      inventory_id: dto.inventory_id,
      category_id: dto.category_id ?? null,
      name: dto.name,
      sku: dto.sku,
      description: dto.description ?? null,
      purchase_price: String(dto.purchase_price),
      selling_price: String(dto.selling_price),
      stock_quantity: dto.stock_quantity ?? 0,
      minimum_stock: dto.minimum_stock ?? 0,
    });

    return this.productRepository.save(product);
  }

  async update(id: number, dto: UpdateProductDto) {
    const product = await this.findOne(id);
    const currentInventory = await this.inventoryRepository.findOne({
      where: { id: product.inventory_id },
    });

    if (!currentInventory) {
      throw new NotFoundException('Product inventory not found');
    }

    if (dto.inventory_id !== undefined) {
      const targetInventory = await this.inventoryRepository.findOne({
        where: { id: dto.inventory_id },
      });

      if (!targetInventory) {
        throw new NotFoundException('Target inventory not found');
      }

      if (targetInventory.organization_id !== currentInventory.organization_id) {
        throw new ConflictException(
          'A product cannot be moved to another organization',
        );
      }
    }

    if (dto.category_id !== undefined && dto.category_id !== null) {
      const category = await this.categoryRepository.findOne({
        where: { id: dto.category_id },
      });

      if (!category) {
        throw new NotFoundException('Category not found');
      }

      if (category.organization_id !== currentInventory.organization_id) {
        throw new ConflictException(
          'A product category must belong to the same organization',
        );
      }
    }

    if (dto.inventory_id !== undefined) {
      product.inventory_id = dto.inventory_id;
    }
    if (dto.category_id !== undefined) {
      product.category_id = dto.category_id;
    }
    if (dto.name !== undefined) {
      product.name = dto.name;
    }
    if (dto.sku !== undefined) {
      product.sku = dto.sku;
    }
    if (dto.description !== undefined) {
      product.description = dto.description;
    }
    if (dto.purchase_price !== undefined) {
      product.purchase_price = String(dto.purchase_price);
    }
    if (dto.selling_price !== undefined) {
      product.selling_price = String(dto.selling_price);
    }
    if (dto.stock_quantity !== undefined) {
      product.stock_quantity = dto.stock_quantity;
    }
    if (dto.minimum_stock !== undefined) {
      product.minimum_stock = dto.minimum_stock;
    }

    try {
      return await this.productRepository.save(product);
    } catch (error) {
      this.handleConstraintError(error);
    }
  }

  async bulkUpdate(dto: BulkUpdateProductsDto) {
    if (Object.keys(dto.changes).length === 0) {
      throw new ConflictException('At least one product change is required');
    }

    return this.dataSource.transaction(async (manager) => {
      const products = await manager
        .getRepository(Product)
        .createQueryBuilder('product')
        .innerJoin(
          Inventory,
          'inventory',
          'inventory.id = product.inventory_id',
        )
        .where('product.id IN (:...productIds)', {
          productIds: dto.product_ids,
        })
        .andWhere('inventory.organization_id = :organizationId', {
          organizationId: dto.organization_id,
        })
        .getMany();

      if (products.length !== dto.product_ids.length) {
        throw new ConflictException(
          'Every product must belong to the specified organization',
        );
      }

      if (
        dto.changes.category_id !== undefined &&
        dto.changes.category_id !== null
      ) {
        const category = await manager.getRepository(Category).findOne({
          where: {
            id: dto.changes.category_id,
            organization_id: dto.organization_id,
          },
        });

        if (!category) {
          throw new ConflictException(
            'The category must belong to the specified organization',
          );
        }
      }

      const update = this.toBulkUpdateValues(dto.changes);
      await manager.getRepository(Product).update(dto.product_ids, update);

      return {
        updated_count: products.length,
        product_ids: dto.product_ids,
      };
    });
  }

  async remove(id: number) {
    const product = await this.findOne(id);
    await this.productRepository.remove(product);

    return { deleted: true, id };
  }

  private handleConstraintError(error: unknown): never {
    if (
      error instanceof QueryFailedError &&
      (error as QueryFailedError & { driverError?: { code?: string } })
        .driverError?.code === '23505'
    ) {
      throw new ConflictException(
        'A product with this SKU already exists in the inventory',
      );
    }

    throw error;
  }

  private toBulkUpdateValues(changes: BulkProductChangesDto) {
    return {
      ...(changes.category_id !== undefined
        ? { category_id: changes.category_id }
        : {}),
      ...(changes.name !== undefined ? { name: changes.name } : {}),
      ...(changes.description !== undefined
        ? { description: changes.description }
        : {}),
      ...(changes.purchase_price !== undefined
        ? { purchase_price: String(changes.purchase_price) }
        : {}),
      ...(changes.selling_price !== undefined
        ? { selling_price: String(changes.selling_price) }
        : {}),
      ...(changes.minimum_stock !== undefined
        ? { minimum_stock: changes.minimum_stock }
        : {}),
    };
  }
}
