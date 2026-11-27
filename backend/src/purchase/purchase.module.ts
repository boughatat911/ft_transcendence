import { UsersModule } from '../users/users.module.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Organization } from '../organization/entities/organization.entity.js';
import { Product } from '../product/entities/product.entity.js';
import { StockMovement } from '../stock-movement/entities/stock-movement.entity.js';
import { PurchaseController } from './purchase.controller.js';
import { PurchaseService } from './purchase.service.js';
import { Purchase } from './entities/purchase.entity.js';
import { PurchaseItem } from './entities/purchase-item.entity.js';
import { Supplier } from './entities/supplier.entity.js';

@Module({
  imports: [
    UsersModule,
    TypeOrmModule.forFeature([
      Organization,
      Product,
      StockMovement,
      Purchase,
      PurchaseItem,
      Supplier,
    ]),
  ],
  controllers: [PurchaseController],
  providers: [PurchaseService],
  exports: [PurchaseService],
})
export class PurchaseModule {}
