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

@Controller('product/:productId/stock-movements')
export class StockMovementController {
  constructor(private readonly stockMovementService: StockMovementService) {}

  @Get()
  findByProduct(@Param('productId', ParseIntPipe) productId: number) {
    return this.stockMovementService.findByProduct(productId);
  }

  @Post()
  create(
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: CreateStockMovementDto,
  ) {
    return this.stockMovementService.create(productId, dto);
  }
}
