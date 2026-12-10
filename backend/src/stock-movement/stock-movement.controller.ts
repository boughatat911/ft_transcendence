import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../users/Guards/auth.guards.js';
import { CurrentUser } from '../users/Decorator/current-user.decorator.js';
import { UsersService } from '../users/users.service.js';
import type { JWTpayloadtypes } from '../utils/types.js';
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { CreateStockMovementDto } from './dto/create-stock-movement.dto.js';
import { StockMovementService } from './stock-movement.service.js';
import { User } from '../users/user.Entity.js';
import { PermissionsGuard } from '../permissions/Guards/permissions.guard.js';

@UseGuards(AuthGuard)
@Controller('product/:productId/stock-movements')
export class StockMovementController {
  constructor(
    private readonly usersService: UsersService,
    private readonly stockMovementService: StockMovementService,
  ) {}

  @Get()
  @UseGuards(PermissionsGuard('inventory', 'view'))
  async findByProduct(
    @Param('productId', ParseIntPipe) productId: number,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.stockMovementService.findByProduct(productId, organizationId);
  }

  @Post()
  @UseGuards(PermissionsGuard('inventory', 'edit'))
  async create(
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: CreateStockMovementDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.stockMovementService.create(
      productId,
      dto,
      organizationId,
      payload.id,
    );
  }
}
