import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CreatePurchaseItemDto } from './dto/create-purchase-item.dto.js';
import { CreatePurchaseDto } from './dto/create-purchase.dto.js';
import { CreateSupplierDto } from './dto/create-supplier.dto.js';
import { PurchaseService } from './purchase.service.js';

@Controller()
export class PurchaseController {
  constructor(private readonly purchaseService: PurchaseService) {}

  @Get('suppliers')
  findSuppliers(
    @Query('organization_id', new ParseIntPipe({ optional: true }))
    organizationId?: number,
  ) {
    return this.purchaseService.findSuppliers(organizationId);
  }

  @Get('suppliers/:id')
  findSupplier(@Param('id', ParseIntPipe) id: number) {
    return this.purchaseService.findSupplier(id);
  }

  @Post('suppliers')
  createSupplier(@Body() dto: CreateSupplierDto) {
    return this.purchaseService.createSupplier(dto);
  }

  @Post('purchases')
  createPurchase(@Body() dto: CreatePurchaseDto) {
    return this.purchaseService.createPurchase(dto);
  }

  @Get('purchases')
  findPurchases(
    @Query('organization_id', new ParseIntPipe({ optional: true }))
    organizationId?: number,
  ) {
    return this.purchaseService.findPurchases(organizationId);
  }

  @Get('purchases/:id')
  findPurchase(@Param('id', ParseIntPipe) id: number) {
    return this.purchaseService.findPurchase(id);
  }

  @Post('purchases/:id/items')
  addItem(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreatePurchaseItemDto,
  ) {
    return this.purchaseService.addItem(id, dto);
  }
}
