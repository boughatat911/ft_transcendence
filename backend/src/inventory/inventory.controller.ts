import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { CurrentUser } from '../users/Decorator/current-user.decorator.js';
import type { JWTpayloadtypes } from '../utils/types.js';
import { UsersService } from '../users/users.service.js';

import { InventoryService } from './inventory.service.js';
import { CreateInventoryDto } from './dto/create-inventory.dto.js';
import { PermissionsGuard } from '../permissions/Guards/permissions.guard.js';

@UseGuards(AuthGuard)
@Controller('inventory')
export class InventoryController {
  constructor(
    private readonly inventoryService: InventoryService,
    private readonly usersService: UsersService,
  ) {}

  @Get()
  @UseGuards(PermissionsGuard('inventory', 'view'))
  async findAll(@CurrentUser() payload: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.inventoryService.findAll(organizationId);
  }

  @Get('current')
  @UseGuards(PermissionsGuard('inventory', 'view'))
  async getCurrent(@CurrentUser() payload: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.inventoryService.getCurrent(organizationId);
  }

  @Get(':id')
  @UseGuards(PermissionsGuard('inventory', 'view'))
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );

    return this.inventoryService.findOne(id, organizationId);
  }

  @Get(':id/stats')
  @UseGuards(PermissionsGuard('inventory', 'view'))
  async getStats(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );

    return this.inventoryService.getStats(id, organizationId);
  }

  @Post()
  @UseGuards(PermissionsGuard('inventory', 'create'))
  async createInventory(
    @Body() dto: CreateInventoryDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.inventoryService.create(dto, organizationId);
  }
}
