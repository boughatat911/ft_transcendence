import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Inventory } from './entities/inventory.entity.js';
import { CreateInventoryDto } from './dto/create-inventory.dto.js';
import { Organization } from '../organization/entities/organization.entity.js';
import { Product } from '../product/entities/product.entity.js';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Inventory)
    private readonly inventoryRepository: Repository<Inventory>,
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}
  async getCurrent(organizationId: number) {
    const existing = await this.inventoryRepository.findOneBy({
      organization_id: organizationId,
    });
    if (existing) return existing;

    const organization = await this.organizationRepository.findOneBy({
      id: organizationId,
    });
    if (!organization) throw new NotFoundException('Organization not found');

    // The database unique index serializes concurrent first-use requests.
    await this.inventoryRepository
      .createQueryBuilder()
      .insert()
      .values({
        organization_id: organizationId,
        name: 'Main warehouse',
        city: organization.city ?? '',
      })
      .orIgnore()
      .execute();
    return this.inventoryRepository.findOneByOrFail({
      organization_id: organizationId,
    });
  }

  async findAll(organizationId: number) {
    // Preserve the legacy array response while returning exactly one warehouse.
    return [await this.getCurrent(organizationId)];
  }

  async findOne(id: number, organizationId: number) {
    const inventory = await this.inventoryRepository.findOne({
      where: { id, organization_id: organizationId },
    });

    if (!inventory) {
      throw new NotFoundException('Inventory not found');
    }
    return inventory;
  }

  async getStats(id: number, organizationId: number) {
    await this.findOne(id, organizationId);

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
      .addSelect('COUNT(DISTINCT product.category_id)', 'category_count')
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

  async create(dto: CreateInventoryDto, organizationId: number) {
    if (!(await this.organizationRepository.existsBy({ id: organizationId }))) {
      throw new NotFoundException('Organization not found');
    }
    const name = dto.name.trim();
    const city = dto.city.trim();
    const existingInventory = await this.inventoryRepository.findOne({
      where: {
        organization_id: organizationId,
      },
    });

    if (existingInventory) {
      throw new ConflictException('This organization already has a warehouse');
    }

    const inventory = this.inventoryRepository.create({
      organization_id: organizationId,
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
          'This organization already has a warehouse',
        );
      }

      throw error;
    }
  }
}
