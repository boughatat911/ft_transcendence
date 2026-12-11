import { Module } from '@nestjs/common';
import { PermissionsService } from './permissions.service.js';
import { PermissionsController } from './permissions.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Permission } from './entities/permission.entity.js';
import { User } from '../users/user.Entity.js';
import { Activity } from '../recent-activities/entities/recent-activity.entity.js';

@Module({

  imports: [
    TypeOrmModule.forFeature([
      Permission,
      User,
      Activity,
    ])
  ],
  providers: [PermissionsService],
  controllers: [PermissionsController],
  exports: [PermissionsService],
})
export class PermissionsModule {}
