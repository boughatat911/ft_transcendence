import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity.js';
import { Repository } from 'typeorm';

import { CreateProductDto } from './dto/create-product.dto.js';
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
  async deleteProduct(id: number): Promise<void>{
	const result = await this.productRepository.delete(id);

	if (result.affected === 0) {
		throw new NotFoundException('Product whit ID ${id} not found');
	}
  }
}
