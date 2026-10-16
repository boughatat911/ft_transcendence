import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Body,
} from '@nestjs/common';

import { InventoryService } from './inventory.service.js';

@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  findAll() {
    return this.inventoryService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.inventoryService.findOne(id);
  }
  @Post()
  CreatProduct(@Body() body: any) {
    return this.inventoryService.create(body);
  }
  @Post()
  createProduct(@Body() body: any) {
    return this.inventoryService.create(body);
  }

  // @Get()
  // @Post()
  // @Patch(':id')
  // @Delete(':id')
}
