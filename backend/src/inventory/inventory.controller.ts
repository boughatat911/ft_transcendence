import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Body,
  Query,
} from '@nestjs/common';

import { InventoryService } from './inventory.service.js';
import { CreateInventoryDto } from './dto/create-inventory.dto.js';

@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  findAll() {
    return this.inventoryService.findAll();
  }

  @Get('current')
  getCurrent() {
    return this.inventoryService.getCurrent();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.inventoryService.findOne(id);
  }

  @Get(':id/stats')
  getStats(
    @Param('id', ParseIntPipe) id: number,
    @Query('organization_id', new ParseIntPipe({ optional: true }))
    organizationId?: number,
  ) {
    return this.inventoryService.getStats(id, organizationId);
  }

  @Post()
  createInventory(@Body() dto: CreateInventoryDto) {
    return this.inventoryService.create(dto);
  }

  // @Get()
  // @Post()
  // @Patch(':id')
  // @Delete(':id')
}
