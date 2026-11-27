import { UsersModule } from '../users/users.module.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaisseSession } from '../caisse/entities/caisse-session.entity.js';
import { Product } from '../product/entities/product.entity.js';
import { StockMovement } from '../stock-movement/entities/stock-movement.entity.js';
import { Payment } from './entities/payment.entity.js';
import { SaleItem } from './entities/sale-item.entity.js';
import { Sale } from './entities/sale.entity.js';
import { SalesController } from './sales.controller.js';
import { SalesService } from './sales.service.js';

@Module({
  imports: [
    UsersModule,
    TypeOrmModule.forFeature([
      Sale,
      SaleItem,
      Payment,
      Product,
      StockMovement,
      CaisseSession,
    ]),
  ],
  controllers: [SalesController],
  providers: [SalesService],
  exports: [SalesService],
})
export class SalesModule {}
