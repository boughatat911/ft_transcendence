import {Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn,} from 'typeorm';
import type { Relation, ValueTransformer } from 'typeorm';
import { Organization } from '../../organization/entities/organization.entity.js'; // local file

const moneyTransformer: ValueTransformer = {
  to: (value: number) => value,
  from: (value: string) => Number(value),
};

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

  @Column({name: 'note', type: 'text', nullable: true})
  note: string | null;

  @Column({ name: 'category_name', type: 'varchar', length: 100 })
  categoryName: string;

  @Column({ name: 'account_code', type: 'varchar', length: 10 })
  accountCode: string;

  @Column({ name: 'is_equipment', type: 'boolean', default: false })
  isEquipment: boolean;

  @Column({ name: 'useful_life_years', type: 'int', default: 0 })
  usefulLifeYears: number;

  @Column({ name: 'amount_ht', type: 'decimal', precision: 12, scale: 2, transformer: moneyTransformer })
  amountHT: number;

  @Column({ name: 'vat_rate', type: 'int' })
  vatRate: number;

  @Column({ name: 'vat_amount', type: 'decimal', precision: 12, scale: 2, transformer: moneyTransformer })
  vatAmount: number;

  @Column({ name: 'amount_ttc', type: 'decimal', precision: 12, scale: 2, transformer: moneyTransformer })
  amountTTC: number;

  @Column({ name: 'vat_deductible', type: 'boolean' })
  vatDeductible: boolean;

  @Column({ name: 'cost_amount', type: 'decimal', precision: 12, scale: 2, transformer: moneyTransformer })
  costAmount: number;
}
