import { UsersModule } from '../users/users.module.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../product/entities/product.entity.js';
import { StockMovement } from './entities/stock-movement.entity.js';
import { StockMovementController } from './stock-movement.controller.js';
import { StockMovementService } from './stock-movement.service.js';
import { PermissionsModule } from '../permissions/permissions.module.js';

@Module({
  imports: [UsersModule, PermissionsModule, TypeOrmModule.forFeature([StockMovement, Product])],
  controllers: [StockMovementController],
  providers: [StockMovementService],
  exports: [StockMovementService],
})
export class StockMovementModule {}
