import { UsersModule } from '../users/users.module.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaisseSession } from '../caisse/entities/caisse-session.entity.js';
import { Product } from '../product/entities/product.entity.js';
import { StockMovement } from '../stock-movement/entities/stock-movement.entity.js';
import { Payment } from './entities/payment.entity.js';
import { SaleItem } from './entities/sale-item.entity.js';
import { Sale } from './entities/sale.entity.js';
import { Refund } from './entities/refund.entity.js';
import { Customer } from '../inventory/entities/customer.entity.js';
import { User } from '../users/user.Entity.js';
import { SalesController } from './sales.controller.js';
import { SalesService } from './sales.service.js';
import { Activity } from '../recent-activities/entities/recent-activity.entity.js'; // Import the Activity entity
import { PermissionsModule } from '../permissions/permissions.module.js';


@Module({
  imports: [
    UsersModule,
    PermissionsModule,
    TypeOrmModule.forFeature([
      Sale,
      SaleItem,
      Payment,
      Refund,
      Product,
      StockMovement,
      CaisseSession,
      Customer,
      User,
      Activity,
    ]),
  ],
  controllers: [SalesController],
  providers: [SalesService],
  exports: [SalesService],
})
export class SalesModule { }