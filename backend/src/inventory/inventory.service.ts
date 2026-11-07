import { CURRENT_ORGANIZATION_ID, checkOrganization } from '../organization/current-organization.js';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Inventory } from './entities/inventory.entity.js';
import { CreateInventoryDto } from './dto/create-inventory.dto.js';
import { Product } from '../product/entities/product.entity.js';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Inventory)
    private readonly inventoryRepository: Repository<Inventory>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}
  findAll() {
    return this.inventoryRepository.find({ where: { organization_id: CURRENT_ORGANIZATION_ID } });
  }

  async findOne(id: number) {
    const inventory = await this.inventoryRepository.findOne({
      where: { id, organization_id: CURRENT_ORGANIZATION_ID },
    });

    if (!inventory) {
      throw new NotFoundException('Inventory not found');
    }
    return inventory;
  }

  async getStats(id: number, organizationId?: number) {
    checkOrganization(organizationId);
    await this.findOne(id);

    const result = await this.productRepository
      .createQueryBuilder('product')
      .select('COUNT(product.id)', 'total_products')
      .addSelect(
        'COALESCE(SUM(product.stock_quantity * product.purchase_price), 0)',
        'total_stock_value',
      )
      .addSelect(
        'COALESCE(SUM(CASE WHEN product.stock_quantity > 0 AND product.stock_quantity <= product.minimum_stock THEN 1 ELSE 0 END), 0)',
        'low_stock_products',
      )
      .addSelect(
        'COALESCE(SUM(CASE WHEN product.stock_quantity = 0 THEN 1 ELSE 0 END), 0)',
        'out_of_stock_products',
      )
      .addSelect(
        'COUNT(DISTINCT product.category_id)',
        'category_count',
      )
      .where('product.inventory_id = :inventoryId', { inventoryId: id })
      .getRawOne<{
        total_products: string;
        total_stock_value: string;
        low_stock_products: string;
        out_of_stock_products: string;
        category_count: string;
      }>();

    return {
      inventory_id: id,
      total_products: Number(result?.total_products ?? 0),
      total_stock_value: Number(result?.total_stock_value ?? 0),
      low_stock_products: Number(result?.low_stock_products ?? 0),
      out_of_stock_products: Number(result?.out_of_stock_products ?? 0),
      category_count: Number(result?.category_count ?? 0),
    };
  }

  async create(dto: CreateInventoryDto) {
    checkOrganization(dto.organization_id);
    const name = dto.name.trim();
    const city = dto.city.trim();
    const existingInventory = await this.inventoryRepository.findOne({
      where: {
        organization_id: CURRENT_ORGANIZATION_ID,
        name,
      },
    });

    if (existingInventory) {
      throw new ConflictException(
        `An inventory named "${name}" already exists in this organization`,
      );
    }

    const inventory = this.inventoryRepository.create({
      organization_id: CURRENT_ORGANIZATION_ID,
      name,
      city,
    });

    try {
      return await this.inventoryRepository.save(inventory);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as QueryFailedError & { driverError?: { code?: string } })
          .driverError?.code === '23505'
      ) {
        throw new ConflictException(
          `An inventory named "${name}" already exists in this organization`,
        );
      }

      throw error;
    }
  }
}
