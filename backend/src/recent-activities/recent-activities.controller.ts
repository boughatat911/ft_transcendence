import { Controller, Get, UseGuards } from '@nestjs/common';

import { RecentActivitiesService } from './recent-activities.service.js';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { CurrentUser } from '../users/Decorator/current-user.decorator.js';
import type { JWTpayloadtypes } from '../utils/types.js';

@Controller('recent-activities')
@UseGuards(AuthGuard)
export class RecentActivitiesController {
  constructor(
    private readonly recentActivitiesService: RecentActivitiesService,
  ) { }

  @Get()
  findRecent(@CurrentUser() payload: JWTpayloadtypes) {
    console.log('Payload received in findRecent:', payload);
    return this.recentActivitiesService.findRecent(payload.id);
  }
}