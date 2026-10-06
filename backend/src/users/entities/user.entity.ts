import {
	Column,
	CreateDateColumn,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
	UpdateDateColumn,
  } from 'typeorm';
  
  import { Organization } from '../../organization/entities/organization.entity';
  import { Notification } from '../../notifications/entities/notification.entity';
  import { Sale } from '../../sales/entities/sale.entity';
  import { Expense } from '../../expenses/entities/expense.entity';
  
  export enum UserRole {
	ADMIN = 'admin',
	MANAGER = 'manager',
	EMPLOYEE = 'employee',
  }
  
  @Entity('users')
  export class User {
	@PrimaryGeneratedColumn()
	id: number;
  
	@Column({
	  name: 'first_name',
	  type: 'varchar',
	  length: 100,
	})
	firstName: string;
  
	@Column({
	  name: 'last_name',
	  type: 'varchar',
	  length: 100,
	})
	lastName: string;
  
	@Column({
	  type: 'varchar',
	  length: 30,
	})
	tele: string;
  
	@Column({
	  type: 'varchar',
	  length: 150,
	  unique: true,
	})
	email: string;
  
	@Column({
	  name: 'password_hash',
	  type: 'varchar',
	})
	passwordHash: string;
  
	@Column({
	  type: 'enum',
	  enum: UserRole,
	  default: UserRole.EMPLOYEE,
	})
	role: UserRole;
  
	@ManyToOne(
	  () => Organization,
	  organization => organization.users,
	  { nullable: false },
	)
	@JoinColumn({ name: 'organization_id' })
	organization: Organization;
  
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
  
	@OneToMany(
	  () => Notification,
	  notification => notification.user,
	)
	notifications: Notification[];
  
	@OneToMany(
	  () => Sale,
	  sale => sale.user,
	)
	sales: Sale[];
  
	@OneToMany(
	  () => Expense,
	  expense => expense.createdBy,
	)
	expenses: Expense[];
  }