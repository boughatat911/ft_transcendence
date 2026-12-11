import { createHash } from 'node:crypto';
import { ConfirmProductImportDto } from './dto/confirm-product-import.dto.js';
import { ProductImport } from './entities/product-import.entity.js';
import { InventoryService } from '../inventory/inventory.service.js';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ImportProductsDto } from './dto/import-products.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity.js';
import { Category } from '../categories/entities/category.entity.js';
import { Inventory } from '../inventory/entities/inventory.entity.js';
import { In, QueryFailedError, Repository } from 'typeorm';

import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { SearchProductsDto } from './dto/search-products.dto.js';
import {
  BulkProductChangesDto,
  BulkUpdateProductsDto,
} from './dto/bulk-update-products.dto.js';
import { DataSource } from 'typeorm';
import {
  StockMovement,
  StockMovementType,
} from '../stock-movement/entities/stock-movement.entity.js';
import { Activity } from '../recent-activities/entities/recent-activity.entity.js';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Inventory)
    private readonly inventoryRepository: Repository<Inventory>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Activity)
    private readonly activityRepo: Repository<Activity>,
    private readonly dataSource: DataSource,
    private readonly inventoryService: InventoryService,
  ) {}
  async getExportRows(organizationId: number) {
    const products = await this.productRepository.find({
      where: {
        inventory: {
          organization_id: organizationId,
        },
      },
      relations: {
        category: true,
      },
      order: {
        id: 'ASC',
      },
    });

    return products.map((product) => ({
      name: product.name,
      category: product.category?.name ?? '',
      description: product.description ?? '',
      purchase_price: product.purchase_price,
      selling_price: product.selling_price,
      vat_rate: product.vat_rate,
      stock_quantity: product.stock_quantity,
      minimum_stock: product.minimum_stock,
    }));
  }
  async exportProductsJson(organizationId: number) {
    const rows = await this.getExportRows(organizationId);

    return {
      filename: 'products.json',
      contentType: 'application/json; charset=utf-8',
      content: JSON.stringify(rows, null, 2),
    };
  }
  private escapeCsvCell(value: string | number): string {
    let text = String(value);

    // Neutralize text that spreadsheets could interpret as a formula.
    if (
      typeof value === 'string' &&
      (/^\s*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text))
    ) {
      text = "'" + text;
    }

    return `"${text.replace(/"/g, '""')}"`;
  }

  async exportProductsCsv(organizationId: number) {
    const rows = await this.getExportRows(organizationId);

    const headers = [
      'name',
      'category',
      'description',
      'purchase_price',
      'selling_price',
      'vat_rate',
      'stock_quantity',
      'minimum_stock',
    ];

    const lines = [
      headers.map((header) => this.escapeCsvCell(header)).join(','),
      ...rows.map((row) =>
        [
          row.name,
          row.category,
          row.description,
          row.purchase_price,
          row.selling_price,
          row.vat_rate,
          row.stock_quantity,
          row.minimum_stock,
        ]
          .map((value) => this.escapeCsvCell(value))
          .join(','),
      ),
    ];

    return {
      filename: 'products.csv',
      contentType: 'text/csv; charset=utf-8',
      content: '\uFEFF' + lines.join('\r\n') + '\r\n',
    };
  }
  async previewImport(dto: ImportProductsDto, organizationId: number) {
    const categories = await this.categoryRepository.find({
      where: {
        organization_id: organizationId,
      },
      select: {
        id: true,
        name: true,
      },
    });

    const categoryNames = new Set(categories.map((category) => category.name));

    const rows = dto.rows.map((row, index) => {
      const errors: string[] = [];

      const categoryWillBeCreated = row.category !== '' && !categoryNames.has(row.category);

      return {
        rowNumber: index + 1,
        name: row.name,
        category: row.category,
        categoryWillBeCreated,
        description: row.description,
        purchase_price: row.purchase_price,
        selling_price: row.selling_price,
        vat_rate: row.vat_rate,
        stock_quantity: row.stock_quantity,
        minimum_stock: row.minimum_stock,
        errors,
      };
    });

    const invalidRows = rows.filter((row) => row.errors.length > 0).length;

    return {
      totalRows: rows.length,
      validRows: rows.length - invalidRows,
      invalidRows,
      canImport: invalidRows === 0,
      rows,
    };
  }
  async confirmImport(
    dto: ConfirmProductImportDto,
    organizationId: number,
    userId: number,
  ) {
    const fingerprint = createHash('sha256')
      .update(
        JSON.stringify(
          dto.rows.map((row) => [
            row.name,
            row.category,
            row.purchase_price,
            row.selling_price,
            row.stock_quantity,
            row.minimum_stock,
            row.description,
            row.vat_rate,
          ]),
        ),
      )
      .digest('hex');

    return this.dataSource.transaction(async (manager) => {
      const key = {
        organization_id: organizationId,
        user_id: userId,
        request_id: dto.request_id,
      };
      await manager.query(
        'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',
        [`product-import:${organizationId}:${userId}:${dto.request_id}`],
      );
      const imports = manager.getRepository(ProductImport);
      const previous = await imports.findOneBy(key);
      if (previous) {
        if (previous.fingerprint !== fingerprint) {
          throw new ConflictException(
            'This import request was already used with different products.',
          );
        }
        return previous.result;
      }

      const inventory = await manager.getRepository(Inventory).findOne({
        where: { organization_id: organizationId },
      });

      if (!inventory) {
        throw new NotFoundException(
          'Open the Inventory page before importing products.',
        );
      }

      const categoryRepository = manager.getRepository(Category);
      const requestedCategoryNames = [...new Set(
        dto.rows.map((row) => row.category).filter((name) => name !== ''),
      )].sort();
      const categoryIds = new Map<string, number>();

      if (requestedCategoryNames.length > 0) {
        // Unique (organization_id, name) handles concurrent imports/manual creation.
        // Insert in a stable order to avoid opposite-order uniqueness lock waits.
        await categoryRepository.createQueryBuilder()
          .insert()
          .into(Category)
          .values(requestedCategoryNames.map((name) => ({ organization_id: organizationId, name })))
          .orIgnore()
          .execute();

        // Keep referenced categories from being renamed/deleted until products commit.
        const categories = await categoryRepository.find({
          where: { organization_id: organizationId, name: In(requestedCategoryNames) },
          order: { name: 'ASC' },
          lock: { mode: 'pessimistic_read' },
        });
        for (const category of categories) categoryIds.set(category.name, category.id);
        if (categoryIds.size !== requestedCategoryNames.length) {
          throw new ConflictException('Categories changed during import. Retry the same request.');
        }
      }

      const productRepository = manager.getRepository(Product);

      const products = productRepository.create(
        dto.rows.map((row) => ({
          inventory_id: inventory.id,
          category_id:
            row.category === '' ? null : categoryIds.get(row.category)!,
          name: row.name,
          description: row.description,
          purchase_price: row.purchase_price,
          selling_price: row.selling_price,
          vat_rate: row.vat_rate,
          stock_quantity: row.stock_quantity,
          minimum_stock: row.minimum_stock,
        })),
      );

      const savedProducts = await productRepository.save(products);

      const movementRepository = manager.getRepository(StockMovement);

      const movements = movementRepository.create(
        savedProducts
          .filter((product) => product.stock_quantity > 0)
          .map((product) => ({
            product_id: product.id,
            user_id: userId,
            type: StockMovementType.ADJUSTMENT,
            quantity: product.stock_quantity,
            reference_id: `product-import:${product.id}`,
            note: 'Initial stock from product import',
          })),
      );

      if (movements.length > 0) {
        await movementRepository.save(movements);
      }

      const result = {
        importedCount: savedProducts.length,
        productIds: savedProducts.map((product) => product.id),
      };
      await imports.save(imports.create({ ...key, fingerprint, result }));

      await manager.getRepository(Activity).save(
        manager.getRepository(Activity).create({
          organization_id: organizationId,
          user_id: userId,
          type: 'product_imported',
          description: `imported ${savedProducts.length} products`,
          metadata: {
            importedCount: savedProducts.length,
            requestId: dto.request_id,
          },
        }),
      );

      return result;
    });
  }
  async findAll(query: SearchProductsDto, organizationId: number) {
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
      organizationId: organizationId,
    });

    if (query.category_id !== undefined) {
      builder.andWhere('product.category_id = :categoryId', {
        categoryId: query.category_id,
      });
    }

    if (query.search) {
      builder.andWhere('product.name ILIKE :search', {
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
      .orderBy(
        sortColumns[query.sort ?? 'updated_at'],
        query.order === 'asc' ? 'ASC' : 'DESC',
      )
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
  async findOne(id: number, organizationId: number) {
    const product = await this.productRepository.findOne({
      where: { id, inventory: { organization_id: organizationId } },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }
  async create(dto: CreateProductDto, organizationId: number, userId: number) {
    const inventory = await this.inventoryService.getCurrent(organizationId);
    if (dto.inventory_id !== undefined && dto.inventory_id !== inventory.id) {
      throw new NotFoundException('Inventory not found for this organization');
    }
    await this.checkReferences(dto, organizationId);
    const product = this.productRepository.create({
      inventory_id: inventory.id,
      category_id: dto.category_id ?? null,
      name: dto.name,
      description: dto.description ?? null,
      purchase_price: String(dto.purchase_price),
      selling_price: String(dto.selling_price),
      vat_rate: dto.vat_rate ?? 20,
      stock_quantity: dto.stock_quantity ?? 0,
      minimum_stock: dto.minimum_stock ?? 0,
    });
    const saved = await this.productRepository.save(product);
    await this.activityRepo.save(
      this.activityRepo.create({
        organization_id: organizationId,
        user_id: userId ?? null,
        type: 'product_created',
        description: `created product "${saved.name}"`,
        metadata: { productId: saved.id },
      }),
    );
    return saved;
  }

  private async checkReferences(dto: UpdateProductDto, organizationId: number) {
    if (
      dto.inventory_id !== undefined &&
      !(await this.inventoryRepository.existsBy({
        id: dto.inventory_id,
        organization_id: organizationId,
      }))
    )
      throw new NotFoundException('Inventory not found');

    if (
      dto.category_id != null &&
      !(await this.categoryRepository.existsBy({
        id: dto.category_id,
        organization_id: organizationId,
      }))
    )
      throw new NotFoundException('Category not found');
  }

  async update(
    id: number,
    dto: UpdateProductDto,
    organizationId: number,
    userId: number,
  ) {
    await this.findOne(id, organizationId);
    await this.checkReferences(dto, organizationId);
    const { purchase_price, selling_price, ...fields } = dto;
    const changes = {
      ...fields,
      ...(purchase_price !== undefined && {
        purchase_price: String(purchase_price),
      }),
      ...(selling_price !== undefined && {
        selling_price: String(selling_price),
      }),
    };
    if (Object.keys(changes).length)
      await this.productRepository.update(id, changes);
    const updated = await this.findOne(id, organizationId);
    await this.activityRepo.save(
      this.activityRepo.create({
        organization_id: organizationId,
        user_id: userId ?? null,
        type: 'product_update',
        description: `updated product "${updated.name}"`,
        metadata: { productId: id },
      }),
    );
    return updated;
  }

  async bulkUpdate(dto: BulkUpdateProductsDto, organizationId: number, userId: number) {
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
          organizationId: organizationId,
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
            organization_id: organizationId,
          },
        });

        if (!category) {
          throw new ConflictException(
            'The category must belong to the specified organization',
          );
        }
      }

      await manager.getRepository(Product).update(dto.product_ids, update);

      await manager.getRepository(Activity).save(
        manager.getRepository(Activity).create({
          organization_id: organizationId,
          user_id: userId ?? null,
          type: 'product_bulk_updated',
          description: `bulk updated ${products.length} products`,
          metadata: {
            productIds: dto.product_ids,
            changes: Object.keys(dto.changes).filter((k) => (dto.changes as Record<string, unknown>)[k] !== undefined),
          },
        }),
      );

      return {
        updated_count: products.length,
        product_ids: dto.product_ids,
      };
    });
  }

  async remove(id: number, organizationId: number, userId: number) {
    const product = await this.findOne(id, organizationId);
    const productName = product.name;
    try {
      await this.productRepository.remove(product);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        error.driverError.code === '23503'
      ) {
        throw new ConflictException(
          'This product is used in sales or purchases and cannot be deleted',
        );
      }
      throw error;
    }

    await this.activityRepo.save(
      this.activityRepo.create({
        organization_id: organizationId,
        user_id: userId ?? null,
        type: 'product_deleted',
        description: `deleted product "${productName}"`,
        metadata: { productId: id },
      }),
    );

    return { deleted: true, id };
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
