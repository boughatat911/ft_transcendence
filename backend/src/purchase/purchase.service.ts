import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Organization } from '../organization/entities/organization.entity.js';
import { Product } from '../product/entities/product.entity.js';
import {
  StockMovement,
  StockMovementType,
} from '../stock-movement/entities/stock-movement.entity.js';
import { CreatePurchaseItemDto } from './dto/create-purchase-item.dto.js';
import { CreatePurchaseDto } from './dto/create-purchase.dto.js';
import { CreateSupplierDto } from './dto/create-supplier.dto.js';
import { Purchase, PurchaseStatus } from './entities/purchase.entity.js';
import { PurchaseItem } from './entities/purchase-item.entity.js';
import { Supplier } from './entities/supplier.entity.js';

@Injectable()
export class PurchaseService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Supplier)
    private readonly supplierRepository: Repository<Supplier>,
    @InjectRepository(Purchase)
    private readonly purchaseRepository: Repository<Purchase>,
    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,
  ) {}

  async findSuppliers(organizationId?: number) {
    return this.supplierRepository.find({
      where: organizationId !== undefined
        ? { organization_id: organizationId }
        : {},
      order: { name: 'ASC' },
    });
  }

  async findSupplier(id: number) {
    const supplier = await this.supplierRepository.findOne({
      where: { id },
      relations: { purchases: true },
    });
    if (!supplier) throw new NotFoundException('Supplier not found');
    return supplier;
  }

  async createSupplier(dto: CreateSupplierDto) {
    await this.ensureOrganization(dto.organization_id);
    return this.supplierRepository.save(
      this.supplierRepository.create({
        organization_id: dto.organization_id,
        name: dto.name,
        email: dto.email ?? null,
        phone: dto.phone ?? null,
        address: dto.address ?? null,
      }),
    );
  }

  async createPurchase(dto: CreatePurchaseDto) {
    await this.ensureOrganization(dto.organization_id);
    const supplier = await this.supplierRepository.findOne({
      where: { id: dto.supplier_id, organization_id: dto.organization_id },
    });
    if (!supplier) {
      throw new NotFoundException(
        'Supplier not found in the specified organization',
      );
    }

    return this.purchaseRepository.save(
      this.purchaseRepository.create({
        organization_id: dto.organization_id,
        supplier_id: dto.supplier_id,
        status: dto.status ?? PurchaseStatus.PENDING,
        note: dto.note ?? null,
      }),
    );
  }

  findPurchases(organizationId?: number) {
    return this.purchaseRepository.find({
      where: organizationId !== undefined
        ? { organization_id: organizationId }
        : {},
      relations: { supplier: true, items: { product: true } },
      order: { created_at: 'DESC' },
    });
  }

  async findPurchase(id: number) {
    const purchase = await this.purchaseRepository.findOne({
      where: { id },
      relations: { supplier: true, items: { product: true } },
    });
    if (!purchase) throw new NotFoundException('Purchase not found');
    return purchase;
  }

  async addItem(purchaseId: number, dto: CreatePurchaseItemDto) {
    return this.dataSource.transaction(async (manager) => {
      const purchase = await manager.getRepository(Purchase).findOne({
        where: { id: purchaseId },
      });
      if (!purchase) throw new NotFoundException('Purchase not found');
      if (purchase.status === PurchaseStatus.CANCELLED) {
        throw new ConflictException('Cannot add items to a cancelled purchase');
      }

      const product = await manager
        .getRepository(Product)
        .createQueryBuilder('product')
        .setLock('pessimistic_write')
        .where('product.id = :productId', { productId: dto.product_id })
        .getOne();
      if (!product) throw new NotFoundException('Product not found');

      const inventory = await manager.getRepository(Organization).findOne({
        where: { id: purchase.organization_id },
      });
      if (!inventory) throw new NotFoundException('Organization not found');

      const productOrganization = await manager
        .createQueryBuilder()
        .select('inventory.organization_id', 'organization_id')
        .from('inventory', 'inventory')
        .where('inventory.id = :inventoryId', {
          inventoryId: product.inventory_id,
        })
        .getRawOne<{ organization_id: number }>();
      if (
        !productOrganization ||
        Number(productOrganization.organization_id) !== purchase.organization_id
      ) {
        throw new ConflictException(
          'Product does not belong to the purchase organization',
        );
      }

      product.stock_quantity +=
        purchase.status === PurchaseStatus.RECEIVED ? dto.quantity : 0;
      if (purchase.status === PurchaseStatus.RECEIVED) {
        await manager.getRepository(Product).save(product);
      }

      const item = await manager.getRepository(PurchaseItem).save(
        manager.getRepository(PurchaseItem).create({
          purchase_id: purchaseId,
          product_id: dto.product_id,
          quantity: dto.quantity,
          unit_price: String(dto.unit_price),
        }),
      );

      if (purchase.status === PurchaseStatus.RECEIVED) {
        await manager.getRepository(StockMovement).save(
          manager.getRepository(StockMovement).create({
            product_id: dto.product_id,
            user_id: null,
            type: StockMovementType.PURCHASE,
            quantity: dto.quantity,
            reference_id: `purchase:${purchaseId}`,
            note: purchase.note ?? 'Purchase received',
          }),
        );
      }

      return item;
    });
  }

  private async ensureOrganization(id: number) {
    const organization = await this.organizationRepository.findOne({
      where: { id },
    });
    if (!organization) throw new NotFoundException('Organization not found');
  }
}
