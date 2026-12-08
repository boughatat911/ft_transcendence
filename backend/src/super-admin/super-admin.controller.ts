import {
    Controller, Get, Patch, Query, UseGuards, Param,
    ParseIntPipe
} from '@nestjs/common';
import { SuperAdminGuard } from '../users/Guards/super-admin.guard.js';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { SuperAdminService } from './super-admin.service.js';
import { HealthService } from '../health/health.service.js';

@Controller('super-admin')
@UseGuards(AuthGuard, SuperAdminGuard)
export class SuperAdminController {

    constructor(
        private readonly superAdminService: SuperAdminService,
        private readonly healthService: HealthService,
    ) { }

    @Get('health')
    getHealth() {
        return this.healthService.check();
    }

    @Get('overview')
    getOverview() {
        return this.superAdminService.getOverview();
    }

    @Get('organizations')
    getOrganizations(
        @Query('page') page = '1',
        @Query('limit') limit = '10',
        @Query('search') search = '',
    ) {
        return this.superAdminService.getOrganizations(
            Number(page),
            Number(limit),
            search,
        );
    }

    @Get('organizations/:id')
    getOrganizationById(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.superAdminService.getOrganizationById(id);
    }

    @Get('users')
    getUsers(
        @Query('page') page = '1',
        @Query('limit') limit = '10',
        @Query('search') search = '',
        @Query('role') role = '',
    ) {
        return this.superAdminService.getUsers(
            Number(page),
            Number(limit),
            search,
            role,
        );
    }

    @Get('tickets')
    getTickets() {
        return this.superAdminService.getTickets();
    }

    @Patch('tickets/:id/approve')
    approveTicket(@Param('id', ParseIntPipe) id: number) {
        return this.superAdminService.approveTicket(id);
    }

    @Get('users/:id')
    getUserById(@Param('id', ParseIntPipe) id: number) {
        return this.superAdminService.getUserById(id);
    }
}