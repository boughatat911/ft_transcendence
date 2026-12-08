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
import { Activity } from '../recent-activities/entities/recent-activity.entity.js';
import { PermissionsModule } from '../permissions/permissions.module.js';

@Module({
  imports: [
    InventoryModule,
	PermissionsModule,
    UsersModule,
    TypeOrmModule.forFeature([Product, Inventory, Activity, Category, ProductImport]),
  ],
  controllers: [ProductController],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule { }
