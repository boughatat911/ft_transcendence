import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import type { Relation } from 'typeorm';
import { Organization } from '../../organization/entities/organization.entity.js';
import { decimalTransformer } from '../decimal.transformer.js';

// The value of the goods counted in the shop on a given day (inventaire).
// On 31 Dec it closes the year; on other days it is only used for provisional statements.
@Entity({ name: 'stock_counts' })
@Unique(['organizationId', 'countDate'])
export class StockCount {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'organization_id', type: 'int' })
  organizationId: number;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Relation<Organization>;

  @Column({ name: 'count_date', type: 'date' })
  countDate: string;

  @Column({ name: 'stock_value', type: 'decimal', precision: 12, scale: 2, transformer: decimalTransformer })
  stockValue: number;
}
