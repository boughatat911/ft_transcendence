import {Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn,} from 'typeorm';
import type { Relation } from 'typeorm';
import { Organization } from '../../organization/entities/organization.entity.js'; // local file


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

  
}
