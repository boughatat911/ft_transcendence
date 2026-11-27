import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service.js';
import { DashboardController } from './dashboard.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Sale } from '../sales/entities/sale.entity.js';
import { StockMovement } from '../stock-movement/entities/stock-movement.entity.js';
import { Product } from '../product/entities/product.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Sale, StockMovement, Product]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule { }