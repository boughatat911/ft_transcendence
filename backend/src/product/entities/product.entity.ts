import { Inventory } from '../../inventory/entities/inventory.entity.js';
import { Category } from '../../categories/entities/category.entity.js';
import { StockMovement } from '../../stock-movement/entities/stock-movement.entity.js';
import type { Relation } from 'typeorm';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  OneToMany,
} from 'typeorm';

@Entity('products')
@Index(['inventory_id', 'sku'], { unique: true })
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  inventory_id: number;

  @Column({ type: 'integer', nullable: true })
  category_id: number | null;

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

  @ManyToOne(() => Inventory, (inventory) => inventory.products, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'inventory_id' })
  inventory: Relation<Inventory>;

  @ManyToOne(() => Category, (category) => category.products, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'category_id' })
  category: Relation<Category> | null;

  @OneToMany(() => StockMovement, (movement) => movement.product)
  stock_movements: Relation<StockMovement[]>;
}
