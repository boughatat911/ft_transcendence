import { createHash } from 'node:crypto';
import { CURRENT_ORGANIZATION_ID } from '../organization/current-organization.js';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CaisseSession } from '../caisse/entities/caisse-session.entity.js';
import { Product } from '../product/entities/product.entity.js';
import {
  StockMovement,
  StockMovementType,
} from '../stock-movement/entities/stock-movement.entity.js';
import { CreateSaleDto } from './dto/create-sale.dto.js';
import { PaymentMethod } from './payment-method.js';
import { Payment } from './entities/payment.entity.js';
import { Sale, SaleStatus } from './entities/sale.entity.js';
import { SaleItem } from './entities/sale-item.entity.js';

@Injectable()
export class SalesService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Sale)
    private readonly saleRepository: Repository<Sale>,
  ) {}

  async create(dto: CreateSaleDto) {
    const requestedItems = new Map<number, number>();
    for (const item of dto.items) {
      requestedItems.set(
        item.product_id,
        (requestedItems.get(item.product_id) ?? 0) + item.quantity,
      );
    }

    const fingerprint = createHash('sha256')
      .update(
        JSON.stringify({
          session: dto.caisse_session_id,
          items: [...requestedItems.entries()].sort(([a], [b]) => a - b),
          discount: dto.discount ?? 0,
          payment_method: dto.payment_method,
          payment_amount: dto.payment_amount,
          customer_id: dto.customer_id ?? null,
        }),
      )
      .digest('hex');

    return this.dataSource.transaction(async (manager) => {
      if (dto.request_id) {
        // Serialize retries before checking stock or the session state.
        await manager.query(
          'SELECT pg_advisory_xact_lock(hashtextextended($1, 0))',
          [CURRENT_ORGANIZATION_ID + ':' + dto.request_id],
        );
        const previous = await manager
          .getRepository(Sale)
          .createQueryBuilder('sale')
          .addSelect(['sale.request_fingerprint', 'sale.checkout_result'])
          .where('sale.organization_id = :organization', {
            organization: CURRENT_ORGANIZATION_ID,
          })
          .andWhere('sale.request_id = :id', { id: dto.request_id })
          .getOne();
        if (previous) {
          if (previous.request_fingerprint !== fingerprint) {
            throw new ConflictException(
              'Checkout request ID was already used with different details',
            );
          }
          return previous.checkout_result;
        }
      }
      const session = await manager
        .getRepository(CaisseSession)
        .createQueryBuilder('session')
        .setLock('pessimistic_write')
        .where('session.id = :id', { id: dto.caisse_session_id })
        .andWhere('session.organization_id = :organizationId', {
          organizationId: CURRENT_ORGANIZATION_ID,
        })
        .getOne();

      if (!session) {
        throw new NotFoundException('Caisse session not found');
      }
      if (!session.is_active) {
        throw new ConflictException('Caisse session is closed');
      }

      const productIds = [...requestedItems.keys()];
      const products = await manager
        .getRepository(Product)
        .createQueryBuilder('product')
        .setLock('pessimistic_write')
        .innerJoin('product.inventory', 'inventory')
        .andWhere('inventory.organization_id = :organizationId', {
          organizationId: CURRENT_ORGANIZATION_ID,
        })
        .andWhere('product.id IN (:...productIds)', { productIds })
        .getMany();
      const productsById = new Map(
        products.map((product) => [product.id, product]),
      );

      if (products.length !== productIds.length) {
        throw new NotFoundException('One or more products were not found');
      }

      let subtotalCents = 0;
      for (const [productId, quantity] of requestedItems) {
        const product = productsById.get(productId);
        if (!product) {
          throw new NotFoundException(`Product ${productId} not found`);
        }
        if (product.stock_quantity < quantity) {
          throw new ConflictException(`Insufficient stock for ${product.name}`);
        }
        subtotalCents +=
          Math.round(Number(product.selling_price) * 100) * quantity;
      }

      const subtotal = subtotalCents / 100;
      const discount = dto.discount ?? 0;
      if (discount > subtotal) {
        throw new BadRequestException('Discount cannot exceed subtotal');
      }

      const total = Number((subtotal - discount).toFixed(2));
      const paymentAmount = Number(dto.payment_amount.toFixed(2));
      if (dto.payment_method === PaymentMethod.CASH && paymentAmount < total) {
        throw new BadRequestException('Cash payment is less than the total');
      }
      if (dto.payment_method === PaymentMethod.TPE && paymentAmount !== total) {
        throw new BadRequestException('TPE payment must equal the total');
      }

      const sale = await manager.getRepository(Sale).save(
        manager.getRepository(Sale).create({
          organization_id: CURRENT_ORGANIZATION_ID,
          request_id: dto.request_id ?? null,
          request_fingerprint: fingerprint,
          user_id: session.user_id,
          caisse_session_id: session.id,
          customer_id: dto.customer_id ?? null,
          status: SaleStatus.PAID,
          payment_method: dto.payment_method,
          subtotal: subtotal.toFixed(2),
          discount: discount.toFixed(2),
          total: total.toFixed(2),
        }),
      );

      const saleItems: SaleItem[] = [];
      const movements: StockMovement[] = [];
      for (const [productId, quantity] of requestedItems) {
        const product = productsById.get(productId);
        if (!product) continue;

        saleItems.push(
          manager.getRepository(SaleItem).create({
            sale_id: sale.id,
            product_id: product.id,
            quantity,
            unit_price: Number(product.selling_price).toFixed(2),
          }),
        );

        product.stock_quantity -= quantity;
        movements.push(
          manager.getRepository(StockMovement).create({
            product_id: product.id,
            user_id: session.user_id,
            type: StockMovementType.SALE,
            quantity,
            reference_id: String(sale.id),
            note: `Sale #${sale.id}`,
          }),
        );
      }

      await manager.getRepository(SaleItem).save(saleItems);
      await manager.getRepository(Payment).save(
        manager.getRepository(Payment).create({
          sale_id: sale.id,
          method: dto.payment_method,
          amount: paymentAmount.toFixed(2),
        }),
      );
      await manager.getRepository(Product).save(products);
      await manager.getRepository(StockMovement).save(movements);

      if (dto.payment_method === PaymentMethod.CASH) {
        session.expected_balance = Number(session.expected_balance) + total;
        await manager.getRepository(CaisseSession).save(session);
      }

      const result = {
        id: sale.id,
        receipt_number: `SF${String(sale.id).padStart(6, '0')}`,
        status: sale.status,
        subtotal: Number(sale.subtotal),
        discount: Number(sale.discount),
        total: Number(sale.total),
        payment_method: sale.payment_method,
        payment_amount: paymentAmount,
        change: Number(Math.max(paymentAmount - total, 0).toFixed(2)),
        items: saleItems,
      };
      await manager
        .getRepository(Sale)
        .update(sale.id, { checkout_result: result });
      return result;
    });
  }

  async findAll(page = 1, sessionId?: number) {
    const [data, total] = await this.saleRepository.findAndCount({
      where: {
        organization_id: CURRENT_ORGANIZATION_ID,
        ...(sessionId && { caisse_session_id: sessionId }),
      },
      order: { id: 'DESC' },
      take: 20,
      skip: (page - 1) * 20,
    });
    return {
      data: data.map((sale) =>
        Object.assign(sale, {
          receipt_number: 'SF' + String(sale.id).padStart(6, '0'),
        }),
      ),
      meta: { page, total, total_pages: Math.ceil(total / 20) },
    };
  }

  async findOne(id: number) {
    const sale = await this.saleRepository.findOne({
      where: { id, organization_id: CURRENT_ORGANIZATION_ID },
      relations: { items: true, payments: true },
    });

    if (!sale) {
      throw new NotFoundException('Sale not found');
    }

    return Object.assign(sale, {
      receipt_number: `SF${String(sale.id).padStart(6, '0')}`,
    });
  }
}
