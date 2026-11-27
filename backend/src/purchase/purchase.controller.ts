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
import { CreatePurchaseItemDto } from './dto/create-purchase-item.dto.js';
import { CreatePurchaseDto } from './dto/create-purchase.dto.js';
import { CreateSupplierDto } from './dto/create-supplier.dto.js';
import { PurchaseService } from './purchase.service.js';

@UseGuards(AuthGuard)
@Controller()
export class PurchaseController {
  constructor(
    private readonly usersService: UsersService,
    private readonly purchaseService: PurchaseService,
  ) {}

  @Get('suppliers')
  async findSuppliers(@CurrentUser() payload: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.purchaseService.findSuppliers(organizationId);
  }

  @Get('suppliers/:id')
  async findSupplier(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.purchaseService.findSupplier(id, organizationId);
  }

  @Post('suppliers')
  async createSupplier(
    @Body() dto: CreateSupplierDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.purchaseService.createSupplier(dto, organizationId);
  }

  @Post('purchases')
  async createPurchase(
    @Body() dto: CreatePurchaseDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.purchaseService.createPurchase(dto, organizationId, payload.id);
  }

  @Get('purchases')
  async findPurchases(@CurrentUser() payload: JWTpayloadtypes) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.purchaseService.findPurchases(organizationId);
  }

  @Get('purchases/:id')
  async findPurchase(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.purchaseService.findPurchase(id, organizationId);
  }

  @Post('purchases/:id/items')
  async addItem(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreatePurchaseItemDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.purchaseService.addItem(id, dto, organizationId, payload.id);
  }
}
