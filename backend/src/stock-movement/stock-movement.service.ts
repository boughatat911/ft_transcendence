import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Product } from '../product/entities/product.entity.js';
import {
  StockMovement,
  StockMovementType,
} from './entities/stock-movement.entity.js';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto.js';
import { Activity } from '../recent-activities/entities/recent-activity.entity.js';

@Injectable()
export class StockMovementService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(StockMovement)
    private readonly movementRepository: Repository<StockMovement>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) { }

  async findByProduct(productId: number, organizationId: number) {
    await this.ensureProduct(productId, organizationId);

    return this.movementRepository.find({
      where: { product_id: productId },
      order: { created_at: 'DESC', id: 'DESC' },
    });
  }

  async create(
    productId: number,
    dto: CreateStockMovementDto,
    organizationId: number,
    userId: number,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const product = await manager
        .getRepository(Product)
        .createQueryBuilder('product')
        .setLock('pessimistic_write')
        .innerJoin('product.inventory', 'inventory')
        .andWhere('inventory.organization_id = :organizationId', {
          organizationId: organizationId,
        })
        .andWhere('product.id = :productId', { productId })
        .getOne();

      if (!product) {
        throw new NotFoundException('Product not found');
      }

      const delta = this.getStockDelta(dto);
      const nextStock = product.stock_quantity + delta;

      if (nextStock < 0) {
        throw new BadRequestException(
          'Stock movement would result in negative stock',
        );
      }

      product.stock_quantity = nextStock;
      await manager.getRepository(Product).save(product);

      const movement = manager.getRepository(StockMovement).create({
        product_id: productId,
        user_id: userId,
        type: dto.type,
        quantity: dto.quantity,
        reference_id: dto.reference_id ?? null,
        note: dto.note ?? null,
      });

      const previousStock = product.stock_quantity - delta;

      await manager.getRepository(Activity).save(
        manager.getRepository(Activity).create({
          organization_id: organizationId,
          user_id: userId,
          type: 'stock_adjusted',
          description: `Adjusted stock for ${product.name} from ${previousStock} to ${nextStock}`,
          metadata: {
            productId,
            productName: product.name,
            movementType: dto.type,
            quantity: dto.quantity,
            previousStock,
            newStock: nextStock,
            note: dto.note ?? null,
            referenceId: dto.reference_id ?? null,
          },
        }),
      );

      return manager.getRepository(StockMovement).save(movement);
    });
  }

  private async ensureProduct(productId: number, organizationId: number) {
    const product = await this.productRepository.findOne({
      where: { id: productId, inventory: { organization_id: organizationId } },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }
  }

  private getStockDelta(dto: CreateStockMovementDto) {
    if (dto.type === StockMovementType.ADJUSTMENT) {
      return dto.quantity;
    }

    if (dto.quantity <= 0) {
      throw new BadRequestException(
        `${dto.type} movement quantity must be greater than zero`,
      );
    }

    return dto.type === StockMovementType.SALE ? -dto.quantity : dto.quantity;
  }
}
