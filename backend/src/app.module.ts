
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryModule } from './inventory/inventory.module.js';
import { createObserveModule } from '@nestjs/observe';
import { ProductController } from './product/product.controller.js';
import { ProductService } from './product/product.service.js';
import { ProductModule } from './product/product.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { StockMovementModule } from './stock-movement/stock-movement.module.js';
import { PurchaseModule } from './purchase/purchase.module.js';
import { CaisseModule } from './caisse/caisse.module.js';
export const { ObserveModule, ObserveInstrument } =
  createObserveModule();
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: Number(config.get<string>('DB_PORT', '5632')),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize: config.get<string>('NODE_ENV') !== 'production',
      }),
    }),

    InventoryModule,

    ProductModule,
    CategoriesModule,
    StockMovementModule,
    PurchaseModule,
    CaisseModule,
  ],
  controllers: [ProductController],
//   providers: [ProductService],
})
export class AppModule {}
