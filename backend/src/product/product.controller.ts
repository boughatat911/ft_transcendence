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
  ParseIntPipe,
  Post,
  Delete,
  Query,
} from '@nestjs/common';

import { ProductService } from './product.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { SearchProductsDto } from './dto/search-products.dto.js';


@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  findAll() {
    return this.productService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productService.findOne(id);
  }

  @Post()
  createProduct(@Body() dto: CreateProductDto) {
    return this.productService.create(dto);
  }
  @Delete(':id')
  async deleteProduct(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.productService.deleteProduct(id);
  }
  @Get('search')
  search(@Query() dto: SearchProductsDto) {
    return this.productsService.search(dto);
  }
}
