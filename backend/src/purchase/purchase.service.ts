import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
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

  async findSuppliers(organizationId: number) {
    return this.supplierRepository.find({
      where: { organization_id: organizationId },
      order: { name: 'ASC' },
    });
  }

  async findSupplier(id: number, organizationId: number) {
    const supplier = await this.supplierRepository.findOne({
      where: { id, organization_id: organizationId },
      relations: { purchases: true },
    });
    if (!supplier) throw new NotFoundException('Supplier not found');
    return supplier;
  }

  async createSupplier(dto: CreateSupplierDto, organizationId: number) {
    await this.ensureOrganization(organizationId);
    return this.supplierRepository.save(
      this.supplierRepository.create({
        organization_id: organizationId,
        name: dto.name,
        email: dto.email ?? null,
        phone: dto.phone ?? null,
        address: dto.address ?? null,
      }),
    );
  }

  async createPurchase(
    dto: CreatePurchaseDto,
    organizationId: number,
    userId: number,
  ) {
    await this.ensureOrganization(organizationId);
    const supplier = await this.supplierRepository.findOne({
      where: { id: dto.supplier_id, organization_id: organizationId },
    });
    if (!supplier) {
      throw new NotFoundException(
        'Supplier not found in the specified organization',
      );
    }

    return this.dataSource.transaction(async (manager) => {
      const purchase = await manager.getRepository(Purchase).save(
        manager.getRepository(Purchase).create({
          organization_id: organizationId,
          supplier_id: dto.supplier_id,
          status: dto.status ?? PurchaseStatus.PENDING,
          note: dto.note ?? null,
        }),
      );
      for (const item of [...(dto.items ?? [])].sort(
        (a, b) => a.product_id - b.product_id,
      )) {
        await this.saveItem(manager, purchase.id, item, organizationId, userId);
      }
      return purchase;
    });
  }

  findPurchases(organizationId: number) {
    return this.purchaseRepository.find({
      where: { organization_id: organizationId },
      relations: { supplier: true, items: { product: true } },
      order: { created_at: 'DESC' },
    });
  }

  async findPurchase(id: number, organizationId: number) {
    const purchase = await this.purchaseRepository.findOne({
      where: { id, organization_id: organizationId },
      relations: { supplier: true, items: { product: true } },
    });
    if (!purchase) throw new NotFoundException('Purchase not found');
    return purchase;
  }

  async addItem(
    purchaseId: number,
    dto: CreatePurchaseItemDto,
    organizationId: number,
    userId: number,
  ) {
    return this.dataSource.transaction((manager) =>
      this.saveItem(manager, purchaseId, dto, organizationId, userId),
    );
  }

  private async saveItem(
    manager: EntityManager,
    purchaseId: number,
    dto: CreatePurchaseItemDto,
    organizationId: number,
    userId: number,
  ) {
    const purchase = await manager.getRepository(Purchase).findOne({
      where: { id: purchaseId, organization_id: organizationId },
    });
    if (!purchase) throw new NotFoundException('Purchase not found');
    if (purchase.status === PurchaseStatus.CANCELLED) {
      throw new ConflictException('Cannot add items to a cancelled purchase');
    }

    const product = await manager
      .getRepository(Product)
      .createQueryBuilder('product')
      .innerJoin('product.inventory', 'inventory')
      .setLock('pessimistic_write')
      .where('product.id = :productId', { productId: dto.product_id })
      .andWhere('inventory.organization_id = :organizationId', {
        organizationId: organizationId,
      })
      .getOne();
    if (!product) throw new NotFoundException('Product not found');

    if (purchase.status === PurchaseStatus.RECEIVED) {
      product.stock_quantity += dto.quantity;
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
          user_id: userId,
          type: StockMovementType.PURCHASE,
          quantity: dto.quantity,
          reference_id: `purchase:${purchaseId}`,
          note: purchase.note ?? 'Purchase received',
        }),
      );
    }

    return item;
  }

  private async ensureOrganization(organizationId: number) {
    const organization = await this.organizationRepository.findOne({
      where: { id: organizationId },
    });
    if (!organization) throw new NotFoundException('Organization not found');
  }
}
