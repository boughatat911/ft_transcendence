import { Organization } from '../organization/entities/organization.entity.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inventory } from './entities/inventory.entity.js';
import { InventoryController } from './inventory.controller.js';
import { InventoryService } from './inventory.service.js';
import { Product } from '../product/entities/product.entity.js';
import { UsersModule } from '../users/users.module.js';
import { Supplier } from './entities/supplier.entity.js';
import { Customer } from './entities/customer.entity.js';
import { PermissionsModule } from '../permissions/permissions.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Inventory,
      Product,
      Organization,
      Supplier,
      Customer,
    ]),
    UsersModule,
    PermissionsModule,
  ],
  controllers: [InventoryController],
  providers: [InventoryService],
  exports: [InventoryService],
})
export class InventoryModule {}
