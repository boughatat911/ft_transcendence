// import {
//   Controller,
//   Get,
//   Param,
//   ParseIntPipe,
//   Post,
//   Body,
// } from '@nestjs/common';
// import { ProductService } from './product.service.js';

// @Controller('product')
// export class ProductController {
//   constructor(private readonly productService: ProductService) {}

//   @Get()
//   findAll() {
//     return this.productService.findAll();
//   }
//   @Get(':id')
//   findOne(@Param('id', ParseIntPipe) id: number) {
//     return this.productService.findOne(id);
//   }
//   @Post()
//   createProduct(@Body() body: any) {
//     return this.productService.create(body);
//   }
// }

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
} from '@nestjs/common';

import { ProductService } from './product.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { SearchProductsDto } from './dto/search-products.dto.js';
import { BulkUpdateProductsDto } from './dto/bulk-update-products.dto.js';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  findAll(@Query() query: SearchProductsDto) {
    return this.productService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productService.findOne(id);
  }

  @Post()
  createProduct(@Body() dto: CreateProductDto) {
    return this.productService.create(dto);
  }

  @Patch('bulk')
  bulkUpdate(@Body() dto: BulkUpdateProductsDto) {
    return this.productService.bulkUpdate(dto);
  }

  @Patch(':id')
  updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productService.update(id, dto);
  }

  @Delete(':id')
  deleteProduct(@Param('id', ParseIntPipe) id: number) {
    return this.productService.remove(id);
  }
}
