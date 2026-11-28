import { ProductImport } from './entities/product-import.entity.js';
import { UsersModule } from '../users/users.module.js';
import { InventoryModule } from '../inventory/inventory.module.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
// import { Inventory } from '../inventory/entities/inventory.entity.js';
import { Product } from './entities/product.entity.js';
import { ProductController } from './product.controller.js';
import { ProductService } from './product.service.js';
import { Inventory } from '../inventory/entities/inventory.entity.js';
import { Category } from '../categories/entities/category.entity.js';

@Module({
  imports: [
    InventoryModule,
    UsersModule,
    TypeOrmModule.forFeature([Product, Inventory, Category, ProductImport]),
  ],
  controllers: [ProductController],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule {}
