// import {
//   Entity,
//   Column,
//   PrimaryGeneratedColumn,
//   CreateDateColumn,
//   UpdateDateColumn,
// } from 'typeorm';
// import { Inventory } from '../../inventory/entities/inventory.entity.js';
// @Entity()
// export class Product {
//   @PrimaryGeneratedColumn()
//   id: number;

//   @Column()
//   organization_id: number;

//   @ManyToOne(() => Inventory, (inventory) => inventory.products, {
//     nullable: false,
//   })
//   @JoinColumn({ name: 'inventory_id' })
//   inventory: Inventory;

//   @Column()
//   category_id: number;

//   @Column()
//   name: string;

//   @Column()
//   sku: string;

//   @Column('text')
//   description: string;

//   @Column()
//   purchase_price: number;

//   @Column()
//   selling_price: number;

//   @Column()
//   stock_quantity: number;

//   @Column()
//   minimum_stock: number;

//   @CreateDateColumn({ type: 'timestamp' })
//   created_at: Date;

//   @UpdateDateColumn({ type: 'timestamp' })
//   updated_at: Date;
// }

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import { Inventory } from '../../inventory/entities/inventory.entity.js';
// import { Category } from '../../categories/entities/category.entity.js';

@Entity('products')
@Index(['inventory_id', 'sku'], { unique: true })
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  inventory_id: number;

  @Column({ type: 'integer', nullable: true })
//   category_id: number | null;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'varchar' })
  sku: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  purchase_price: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  selling_price: string;

  @Column({ type: 'integer', default: 0 })
  stock_quantity: number;

  @Column({ type: 'integer', default: 0 })
  minimum_stock: number;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp', nullable: true })
  updated_at: Date | null;

  // Relation: Product belongs to one Inventory
//   @ManyToOne(() => Inventory, (inventory) => inventory.products, {
//     onDelete: 'CASCADE',
//   })
  @JoinColumn({ name: 'inventory_id' })
  inventory: Inventory;

  // Relation: Product can belong to one Category
//   @ManyToOne(() => Category, (category) => category.products, {
//     nullable: true,
//     onDelete: 'SET NULL',
//   })
//   @JoinColumn({ name: 'category_id' })
//   category: Category | null;
}