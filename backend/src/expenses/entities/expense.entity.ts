import {Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn,} from 'typeorm';
import type { Relation } from 'typeorm';
import { Organization } from '../../organization/entities/organization.entity.js'; // local file
import { ChargeType, CostBehavior, PaymentMethod, PaymentStatus } from '../expense.enums.js';
import { decimalTransformer } from '../decimal.transformer.js';
import { ExpenseAllocation } from './expense-allocation.entity.js';
import { ExpenseCategory } from './expense-category.entity.js';
import { Supplier } from '../../inventory/entities/supplier.entity.js';

@Entity({ name: 'expenses' })
export class Expense {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'organization_id', type: 'int' })
  organizationId: number;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Relation<Organization>;

  @Column({ type: 'date' })
  date: string;

  @Column({ name: 'receipt_number', type: 'varchar', length: 100, nullable: true })
  receiptNumber: string | null;

  @Column({ type: 'varchar' ,length: 100,nullable: true })
  supplier: string | null;

  @Column({ name: 'supplier_id', type: 'int', nullable: true })
  supplierId: number | null;

  @ManyToOne(() => Supplier, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'supplier_id' })
  supplierRecord: Relation<Supplier> | null;

  @Column({name: 'note', type: 'text', nullable: true})
  note: string | null;

  @Column({ name: 'category_id', type: 'int', nullable: true })
  categoryId: number | null;

  @ManyToOne(() => ExpenseCategory, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id' })
  category: Relation<ExpenseCategory> | null;

  @Column({ name: 'category_name', type: 'varchar', length: 100 })
  categoryName: string;

  @Column({ name: 'account_code', type: 'varchar', length: 10 })
  accountCode: string;

  @Column({ name: 'is_equipment', type: 'boolean', default: false })
  isEquipment: boolean;

  @Column({ name: 'useful_life_years', type: 'int', default: 0 })
  usefulLifeYears: number;

  // Optional yearly depreciation rate in % (e.g. 15). 0 = use usefulLifeYears instead.
  @Column({ name: 'depreciation_rate', type: 'decimal', precision: 5, scale: 2, default: 0, transformer: decimalTransformer })
  depreciationRate: number;

  @Column({ name: 'amount_ht', type: 'decimal', precision: 12, scale: 2, transformer: decimalTransformer })
  amountHT: number;

  @Column({ name: 'vat_rate', type: 'int' })
  vatRate: number;

  @Column({ name: 'vat_amount', type: 'decimal', precision: 12, scale: 2, transformer: decimalTransformer })
  vatAmount: number;

  @Column({ name: 'amount_ttc', type: 'decimal', precision: 12, scale: 2, transformer: decimalTransformer })
  amountTTC: number;

  @Column({ name: 'vat_deductible', type: 'boolean' })
  vatDeductible: boolean;

  @Column({ name: 'cost_amount', type: 'decimal', precision: 12, scale: 2, transformer: decimalTransformer })
  costAmount: number;

  @Column({ name: 'payment_status', type: 'enum', enum: PaymentStatus, enumName: 'expense_payment_status' })
  paymentStatus: PaymentStatus;

  @Column({ name: 'payment_method', type: 'enum', enum: PaymentMethod, enumName: 'expense_payment_method' })
  paymentMethod: PaymentMethod;

  @Column({ name: 'due_date', type: 'date', nullable: true })
  dueDate: string | null;

  @Column({ name: 'paid_at', type: 'date', nullable: true })
  paidAt: string | null;

  @Column({ name: 'cost_behavior', type: 'enum', enum: CostBehavior, enumName: 'expense_cost_behavior' })
  costBehavior: CostBehavior;

  @Column({ name: 'charge_type', type: 'enum', enum: ChargeType, enumName: 'expense_charge_type' })
  chargeType: ChargeType;

  @OneToMany(() => ExpenseAllocation, (allocation) => allocation.expense, { cascade: true })
  allocations: Relation<ExpenseAllocation[]>;
}
