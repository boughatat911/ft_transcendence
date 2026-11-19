import { Organization } from '../organization/entities/organization.entity.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inventory } from './entities/inventory.entity.js';
import { InventoryController } from './inventory.controller.js';
import { InventoryService } from './inventory.service.js';
import { Product } from '../product/entities/product.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Inventory, Product, Organization])],
  controllers: [InventoryController],
  providers: [InventoryService],
  exports: [InventoryService],
})
export class InventoryModule {}
