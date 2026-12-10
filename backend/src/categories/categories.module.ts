import { UsersModule } from '../users/users.module.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriesController } from './categories.controller.js';
import { CategoriesService } from './categories.service.js';
import { Category } from './entities/category.entity.js';
import { Organization } from '../organization/entities/organization.entity.js';
import { PermissionsModule } from '../permissions/permissions.module.js';

@Module({
  imports: [UsersModule, PermissionsModule, TypeOrmModule.forFeature([Category, Organization])],
  controllers: [CategoriesController],
  providers: [CategoriesService],
  exports: [CategoriesService],
})
export class CategoriesModule {}
