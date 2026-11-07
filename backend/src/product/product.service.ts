import { CURRENT_ORGANIZATION_ID, checkOrganization } from '../organization/current-organization.js';
import {
  BadRequestException,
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
    checkOrganization(query.organization_id);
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

    builder.andWhere('inventory.organization_id = :organizationId', {
      organizationId: CURRENT_ORGANIZATION_ID,
    });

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
      where: { id, inventory: { organization_id: CURRENT_ORGANIZATION_ID } },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }
  async create(dto: CreateProductDto) {
    await this.checkReferences(dto);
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

    try {
      return await this.productRepository.save(product);
    } catch (error) {
      this.handleConstraintError(error);
    }
  }

  private async checkReferences(dto: UpdateProductDto) {
    if (dto.inventory_id !== undefined && !await this.inventoryRepository.existsBy({
      id: dto.inventory_id, organization_id: CURRENT_ORGANIZATION_ID,
    })) throw new NotFoundException('Inventory not found');

    if (dto.category_id != null && !await this.categoryRepository.existsBy({
      id: dto.category_id, organization_id: CURRENT_ORGANIZATION_ID,
    })) throw new NotFoundException('Category not found');
  }

  async update(id: number, dto: UpdateProductDto) {
    await this.findOne(id);
    await this.checkReferences(dto);
    const { purchase_price, selling_price, ...fields } = dto;
    const changes = {
      ...fields,
      ...(purchase_price !== undefined && { purchase_price: String(purchase_price) }),
      ...(selling_price !== undefined && { selling_price: String(selling_price) }),
    };
    try {
      if (Object.keys(changes).length) await this.productRepository.update(id, changes);
      return await this.findOne(id);
    } catch (error) {
      this.handleConstraintError(error);
    }
  }

  async bulkUpdate(dto: BulkUpdateProductsDto) {
    checkOrganization(dto.organization_id);
    const update = this.toBulkUpdateValues(dto.changes);
    if (Object.keys(update).length === 0) {
      throw new BadRequestException('At least one product change is required');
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
          organizationId: CURRENT_ORGANIZATION_ID,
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
            organization_id: CURRENT_ORGANIZATION_ID,
          },
        });

        if (!category) {
          throw new ConflictException(
            'The category must belong to the specified organization',
          );
        }
      }

      await manager.getRepository(Product).update(dto.product_ids, update);

      return {
        updated_count: products.length,
        product_ids: dto.product_ids,
      };
    });
  }

  async remove(id: number) {
    const product = await this.findOne(id);
    try {
      await this.productRepository.remove(product);
    } catch (error) {
      if (error instanceof QueryFailedError && error.driverError.code === '23503') {
        throw new ConflictException('This product is used in sales or purchases and cannot be deleted');
      }
      throw error;
    }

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
