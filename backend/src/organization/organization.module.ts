import { Module } from '@nestjs/common';
import { OrganizationService } from './organization.service.js';
import { OrganizationController } from './organization.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Organization } from './entities/organization.entity.js';
import { UsersModule } from '../users/users.module.js';
import { User } from '../users/user.Entity.js';

@Module({
  controllers: [OrganizationController],

  providers: [OrganizationService],

  imports: [
    TypeOrmModule.forFeature([Organization]),
    TypeOrmModule.forFeature([User]),
    UsersModule,
  ],
})
export class OrganizationModule {}
