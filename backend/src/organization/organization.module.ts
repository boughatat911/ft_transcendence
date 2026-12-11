import { Module } from '@nestjs/common';
import { OrganizationService } from './organization.service.js';
import { OrganizationController } from './organization.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Organization } from './entities/organization.entity.js';
import { UsersModule } from '../users/users.module.js';
import { User } from '../users/user.Entity.js';
import { Activity } from '../recent-activities/entities/recent-activity.entity.js';

@Module({
  controllers: [OrganizationController],

  providers: [OrganizationService],

  imports: [
    TypeOrmModule.forFeature([Organization, User, Activity]),
    UsersModule,
  ],
})
export class OrganizationModule {}
