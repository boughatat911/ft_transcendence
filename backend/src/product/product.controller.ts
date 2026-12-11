import { ConfirmProductImportDto } from './dto/confirm-product-import.dto.js';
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
  Res,
} from '@nestjs/common';
import { ImportProductsDto } from './dto/import-products.dto.js';
import { ProductService } from './product.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { SearchProductsDto } from './dto/search-products.dto.js';
import { BulkUpdateProductsDto } from './dto/bulk-update-products.dto.js';

import { AuthGuard } from '../users/Guards/auth.guards.js';
import { CurrentUser } from '../users/Decorator/current-user.decorator.js';
import { UsersService } from '../users/users.service.js';
import type { JWTpayloadtypes } from '../utils/types.js';
import type { Response } from 'express';
import { ExportProductsDto } from './dto/export-products.dto.js';
import { PermissionsGuard } from '../permissions/Guards/permissions.guard.js';

@UseGuards(AuthGuard)
@Controller('product')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    private readonly usersService: UsersService,
  ) { }

  @Get()
  @UseGuards(PermissionsGuard('inventory', 'view'))
  async findAll(
    @Query() query: SearchProductsDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.productService.findAll(query, organizationId);
  }
  @Get('export')
  @UseGuards(PermissionsGuard('inventory', 'create'))
  async exportProducts(
    @Query() query: ExportProductsDto,
    @CurrentUser() payload: JWTpayloadtypes,
    @Res() response: Response,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );

    const file =
      query.format === 'json'
        ? await this.productService.exportProductsJson(organizationId)
        : await this.productService.exportProductsCsv(organizationId);

    response.setHeader('Content-Type', file.contentType);

    response.setHeader(
      'Content-Disposition',
      `attachment; filename="${file.filename}"`,
    );

    response.setHeader('Cache-Control', 'no-store');

    response.send(file.content);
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
    return this.productService.findOne(id, organizationId);
  }
  @Post('import/preview')
  @UseGuards(PermissionsGuard('inventory', 'create'))
  async previewImport(
    @Body() dto: ImportProductsDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );

    return this.productService.previewImport(dto, organizationId);
  }
  @Post('import/confirm')
  @UseGuards(PermissionsGuard('inventory', 'create'))
  async confirmImport(
    @Body() dto: ConfirmProductImportDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );

    return this.productService.confirmImport(dto, organizationId, payload.id);
  }
  @Post()
  @UseGuards(PermissionsGuard('inventory', 'create'))
  async createProduct(
    @Body() dto: CreateProductDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.productService.create(dto, organizationId, payload.id);
  }

  @Patch('bulk')
  @UseGuards(PermissionsGuard('inventory', 'edit'))
  async bulkUpdate(
    @Body() dto: BulkUpdateProductsDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.productService.bulkUpdate(dto, organizationId, payload.id);
  }

  @Patch(':id')
  @UseGuards(PermissionsGuard('inventory', 'edit'))
  async updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.productService.update(id, dto, organizationId, payload.id);
  }

  @Delete(':id')
  @UseGuards(PermissionsGuard('inventory', 'delete'))
  async deleteProduct(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() payload: JWTpayloadtypes,
  ) {
    const organizationId = await this.usersService.getOrganizationId(
      payload.id,
    );
    return this.productService.remove(id, organizationId, payload.id);
  }
}
