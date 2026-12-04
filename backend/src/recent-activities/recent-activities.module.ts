import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Activity } from './entities/recent-activity.entity.js';
import { User } from '../users/user.Entity.js'; // Adjust path
import { RecentActivitiesService } from './recent-activities.service.js';
import { RecentActivitiesController } from './recent-activities.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Activity, User])],
  controllers: [RecentActivitiesController],
  providers: [RecentActivitiesService],
  exports: [RecentActivitiesService],
})
export class RecentActivitiesModule { }