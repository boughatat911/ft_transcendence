import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { Product } from '../../product/entities/product.entity.js';
import type { Relation } from 'typeorm';

@Entity('inventory')
@Index(['organization_id', 'name'], { unique: true })
@Index('one_inventory_per_organization', ['organization_id'], { unique: true })
export class Inventory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  organization_id: number;

  @Column()
  name: string;

  @Column()
  city: string;

  @OneToMany(() => Product, (product) => product.inventory)
  products: Relation<Product[]>;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;
}
