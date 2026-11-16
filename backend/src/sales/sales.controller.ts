import {
  Body,
  BadRequestException,
  Query,
  DefaultValuePipe,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { CreateSaleDto } from './dto/create-sale.dto.js';
import { SalesService } from './sales.service.js';

@Controller('sales')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  create(@Body() dto: CreateSaleDto) {
    return this.salesService.create(dto);
  }

  @Get()
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('session_id', new ParseIntPipe({ optional: true }))
    sessionId?: number,
  ) {
    if (page < 1 || (sessionId !== undefined && sessionId < 1))
      throw new BadRequestException('Invalid page or session');
    return this.salesService.findAll(page, sessionId);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.salesService.findOne(id);
  }
}
