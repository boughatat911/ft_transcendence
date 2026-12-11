import {
  Controller,
  Get,
  Query,
  UseGuards,
  Req,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { Request } from 'express';

import { User } from '../users/user.Entity.js';
import { CURRENT_USER_KEY } from '../utils/constants.js';
import { userType } from '../utils/enums.js';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { DashboardService } from './dashboard.service.js';
@Controller('dashboard')
@UseGuards(AuthGuard)
export class DashboardController {
  constructor(
    private readonly dashboardService: DashboardService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  //   @Get('stats')
  //   async getStats(
  //     @Req() request: Request,
  //     @Query('stats') stats: string,
  //     @Query('orgId') orgId: string,
  //   ) {
  //     const payload = request[CURRENT_USER_KEY] as { id: number };

  //     const user = await this.userRepository.findOne({
  //       where: { id: payload.id },
  //       select: {
  //         id: true,
  //         role: true,
  //       },
  //     });

  //     if (!user || user.role !== userType.ADMIN) {
  //       return null;
  //     }

  //     return this.dashboardService.handlePeriods(
  //       stats,
  //       String(user.id),
  //       orgId,
  //     );
  //   }
  @Get('stats')
  async getStats(@Req() request: Request, @Query('stats') stats: string) {
    const payload = request[CURRENT_USER_KEY] as { id: number };

    const user = await this.userRepository.findOne({
      where: { id: payload.id },
      select: {
        id: true,
        role: true,
        organization_id: true,
      },
    });

    if (!user || user.role !== userType.ADMIN) {
      throw new ForbiddenException('You do not have permission to access the dashboard');
    }

    if (
      user.organization_id === null ||
      !Number.isSafeInteger(user.organization_id) ||
      user.organization_id < 1
    ) {
      throw new ForbiddenException('No organization assigned');
    }

    return this.dashboardService.handlePeriods(
      stats,
      String(user.id),
      String(user.organization_id),
    );
  }

  @Get('recent-sales')
  async getRecentSales(
    @Req() request: Request,
    @Query('limit') limit?: string,
  ) {
    const payload = request[CURRENT_USER_KEY] as { id: number };

    const user = await this.userRepository.findOne({
      where: { id: payload.id },
      select: {
        id: true,
        role: true,
        organization_id: true,
      },
    });

    if (!user || user.role !== userType.ADMIN) {
      throw new ForbiddenException('You do not have permission to access the dashboard');
    }

    if (!user.organization_id) {
      return [];
    }

    const parsedLimit = Number.parseInt(limit ?? '5', 10);
    const safeLimit = Number.isNaN(parsedLimit)
      ? 5
      : Math.min(Math.max(parsedLimit, 1), 20);

    return this.dashboardService.getRecentSales(
      user.organization_id,
      safeLimit,
    );
  }
}
