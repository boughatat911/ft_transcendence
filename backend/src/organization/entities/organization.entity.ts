import {
	Column,
	CreateDateColumn,
	Entity,
	OneToMany,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
  } from 'typeorm';
  
  import { User } from '../../users/entities/user.entity.js';
  import { Customer } from '../../customers/entities/customer.entity.js';
  import { Supplier } from '../../suppliers/entities/supplier.entity.js';
  import { Inventory } from '../../inventory/entities/inventory.entity.js';
  import { Expense } from '../../expenses/entities/expense.entity.js';
  
  @Entity('organization')
  export class Organization {
	@PrimaryGeneratedColumn()
	id: number;
  
	@Column({ type: 'varchar', length: 150 })
	name: string;
  
	@Column({ type: 'varchar', length: 100 })
	city: string;
  
	@CreateDateColumn({
	  name: 'created_at',
	  type: 'timestamptz',
	})
	createdAt: Date;
  
	@UpdateDateColumn({
	  name: 'updated_at',
	  type: 'timestamptz',
	})
	updatedAt: Date;
  
	@OneToMany(() => User, user => user.organization)
	users: User[];
  
	@OneToMany(() => Customer, customer => customer.organization)
	customers: Customer[];
  
	@OneToMany(() => Supplier, supplier => supplier.organization)
	suppliers: Supplier[];
  
	@OneToMany(() => Inventory, inventory => inventory.organization)
	inventories: Inventory[];
  
	@OneToMany(() => Expense, expense => expense.organization)
	expenses: Expense[];
  }