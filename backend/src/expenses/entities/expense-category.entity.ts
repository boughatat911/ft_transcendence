import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import type { Relation } from 'typeorm';
import { Organization } from '../../organization/entities/organization.entity.js';
import { CostBehavior } from '../expense.enums.js';

@Entity({ name: 'expense_categories' })
@Unique(['organizationId', 'name'])
export class ExpenseCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'organization_id', type: 'int' })
  organizationId: number;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Relation<Organization>;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ name: 'account_code', type: 'varchar', length: 10 })
  accountCode: string;

  @Column({ name: 'default_vat_rate', type: 'int' })
  defaultVatRate: number;

  @Column({ name: 'default_behavior', type: 'enum', enum: CostBehavior, enumName: 'expense_category_behavior' })
  defaultBehavior: CostBehavior;
}
