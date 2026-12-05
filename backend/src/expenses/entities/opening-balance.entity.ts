import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import type { Relation } from 'typeorm';
import { Organization } from '../../organization/entities/organization.entity.js';
import { decimalTransformer } from '../decimal.transformer.js';

export enum LegalForm {
  SOLE_OWNER = 'sole_owner',
  COMPANY = 'company',
}

// The money the shop had when it started using the app. One row per shop, entered once.
@Entity({ name: 'opening_balances' })
@Unique(['organizationId'])
export class OpeningBalance {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'organization_id', type: 'int' })
  organizationId: number;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Relation<Organization>;

  @Column({ name: 'legal_form', type: 'enum', enum: LegalForm, enumName: 'opening_balance_legal_form' })
  legalForm: LegalForm;

  @Column({ name: 'start_date', type: 'date' })
  startDate: string;

  @Column({ name: 'cash_amount', type: 'decimal', precision: 12, scale: 2, transformer: decimalTransformer })
  cashAmount: number;

  @Column({ name: 'bank_amount', type: 'decimal', precision: 12, scale: 2, transformer: decimalTransformer })
  bankAmount: number;
}
