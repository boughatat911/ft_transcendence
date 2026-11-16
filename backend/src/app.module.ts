import { ExpensesModule } from './expenses/expenses.module.js';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { databaseConfig } from './config/database.config.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryModule } from './inventory/inventory.module.js';
import { createObserveModule } from '@nestjs/observe';
import { ProductModule } from './product/product.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { StockMovementModule } from './stock-movement/stock-movement.module.js';
import { PurchaseModule } from './purchase/purchase.module.js';
import { CaisseModule } from './caisse/caisse.module.js';
import { SalesModule } from './sales/sales.module.js';
export const { ObserveModule, ObserveInstrument } = createObserveModule();
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: databaseConfig,
    }),

    ExpensesModule,
    InventoryModule,

    ProductModule,
    CategoriesModule,
    StockMovementModule,
    PurchaseModule,
    CaisseModule,
    SalesModule,
  ],
})
export class AppModule {}
