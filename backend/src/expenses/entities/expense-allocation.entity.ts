import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Expense } from './expense.entity.js';
import { CostCenter } from './cost-center.entity.js';
import { decimalTransformer } from '../decimal.transformer.js';

@Entity({ name: 'expense_allocations' })
export class ExpenseAllocation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'expense_id', type: 'int' })
  expenseId: number;

  @ManyToOne(() => Expense, (expense) => expense.allocations, { onDelete: 'CASCADE', orphanedRowAction: 'delete' })
  @JoinColumn({ name: 'expense_id' })
  expense: Relation<Expense>;

  @Column({ name: 'cost_center_id', type: 'int' })
  costCenterId: number;

  @ManyToOne(() => CostCenter, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'cost_center_id' })
  costCenter: Relation<CostCenter>;

  @Column({ name: 'cost_center_name', type: 'varchar', length: 100 })
  costCenterName: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, transformer: decimalTransformer })
  percentage: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, transformer: decimalTransformer })
  amount: number;
}
