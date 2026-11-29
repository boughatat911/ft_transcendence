import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  ParseIntPipe,
  Post,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';

import { ProductService } from './product.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { SearchProductsDto } from './dto/search-products.dto.js';
import { BulkUpdateProductsDto } from './dto/bulk-update-products.dto.js';

import { AuthGuard } from '../users/Guards/auth.guards.js';
import { CurrentUser } from '../users/Decorator/current-user.decorator.js';
import { UsersService } from '../users/users.service.js';
import type { JWTpayloadtypes } from '../utils/types.js';

@UseGuards(AuthGuard)
@Controller('product')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    private readonly usersService: UsersService,
  ) {}

  @Get()
  async findAll(
    @Query() query: SearchProductsDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.productService.findAll(query, organizationId);
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.productService.findOne(id, organizationId);
  }

  @Post()
  async createProduct(
    @Body() dto: CreateProductDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.productService.create(dto, organizationId);
  }

  @Patch('bulk')
  async bulkUpdate(
    @Body() dto: BulkUpdateProductsDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.productService.bulkUpdate(dto, organizationId);
  }

  @Patch(':id')
  async updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.productService.update(id, dto, organizationId);
  }

  @Delete(':id')
  async deleteProduct(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.productService.remove(id, organizationId);
  }
}
