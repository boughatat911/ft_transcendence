import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service.js';
import { DashboardQueryDto } from './dto/create-dashboard.dto.js';
import { UpdateDashboardDto } from './dto/update-dashboard.dto.js';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) { }

  @Get('stats')
  getStats(
    @Query('stats') stats: string,
    @Query('id') id: string,
    @Query('orgId') orgId: string,
  ) {
    return (this.dashboardService.handlePeriods(stats, id, orgId));
  }
}
