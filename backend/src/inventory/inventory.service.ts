import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/inventory.entity.js';

@Injectable()
export class InventoryService {
  private products = [
    {
      id: 1,
      name: 'Argan Oil 100ml',
      sku: 'ARG-100',
      category: 'Skincare',
      purchasePrice: 52,
      sellingPrice: 100,
      quantity: 4,
      minStock: 15,
    },
    {
      id: 2,
      name: 'Matte Lipstick - Rose',
      sku: 'LIP-ROSE',
      category: 'Makeup',
      purchasePrice: 35,
      sellingPrice: 70,
      quantity: 20,
      minStock: 5,
    },
  ];

  findAll() {
    return this.products;
  }

  findOne(id: number) {
    const product = this.products.find(
      (product) => product.id === id,
    );

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }
  constructor(
	@InjectRepository(Product)
	pritvate readonly productRepository: Repository<Product>,
  ){}
   async create(body: any) {
    const inventory = this.productRepository.create(body);

    return this.productRepository.save(inventory);
  }
//    async create(body: any) {
// 	const product = this.
//     // Step 1
//     // Step 2
//     // Step 3
//   }
}
