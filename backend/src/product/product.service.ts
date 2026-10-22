import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity.js';
import { Repository } from 'typeorm';

import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}
  findAll() {
    return this.productRepository.find();
  }
  async findOne(id: number) {
    const product = await this.productRepository.findOne({
      where: { id: id },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }
  async create(dto: CreateProductDto) {
    const product = this.productRepository.create({
      inventory_id: dto.inventory_id,
      category_id: dto.category_id ?? null,
      name: dto.name,
      sku: dto.sku,
      description: dto.description ?? null,
      purchase_price: String(dto.purchase_price),
      selling_price: String(dto.selling_price),
      stock_quantity: dto.stock_quantity ?? 0,
      minimum_stock: dto.minimum_stock ?? 0,
    });

    return this.productRepository.save(product);
  }

  async update(id: number, dto: UpdateProductDto) {
    const product = await this.findOne(id);

    if (dto.inventory_id !== undefined) {
      product.inventory_id = dto.inventory_id;
    }
    if (dto.category_id !== undefined) {
      product.category_id = dto.category_id;
    }
    if (dto.name !== undefined) {
      product.name = dto.name;
    }
    if (dto.sku !== undefined) {
      product.sku = dto.sku;
    }
    if (dto.description !== undefined) {
      product.description = dto.description;
    }
    if (dto.purchase_price !== undefined) {
      product.purchase_price = String(dto.purchase_price);
    }
    if (dto.selling_price !== undefined) {
      product.selling_price = String(dto.selling_price);
    }
    if (dto.stock_quantity !== undefined) {
      product.stock_quantity = dto.stock_quantity;
    }
    if (dto.minimum_stock !== undefined) {
      product.minimum_stock = dto.minimum_stock;
    }

    return this.productRepository.save(product);
  }

  async remove(id: number) {
    const product = await this.findOne(id);
    await this.productRepository.remove(product);

    return { deleted: true, id };
  }
}
