import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inventory } from './entities/inventory.entity.js';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Inventory)
    private readonly inventoryRepository: Repository<Inventory>,
  ) {}
  findAll() {
    return this.inventoryRepository.find();
  }

  async findOne(id: number) {
    const inventory = await this.inventoryRepository.findOne({
      where: { id: id },
    });

    if (!inventory) {
      throw new NotFoundException('Inventory not found');
    }
    return inventory;
  }

  async create(body: any) {
    const inventory = this.inventoryRepository.create(body);

    return this.inventoryRepository.save(inventory);
  }
}
