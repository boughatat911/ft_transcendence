import type { Relation } from 'typeorm';
import {
  Column,
  Index,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CaisseSession } from '../../caisse/entities/caisse-session.entity.js';
import { SaleItem } from './sale-item.entity.js';
import { PaymentMethod } from '../payment-method.js';
import { Payment } from './payment.entity.js';

export enum SaleStatus {
  PAID = 'paid',
  REFUNDED = 'refunded',
  CANCELLED = 'cancelled',
}

@Entity('sales')
@Index('sales_checkout_request', ['organization_id', 'request_id'], {
  unique: true,
})
export class Sale {
  @Column({ type: 'uuid', nullable: true })
  request_id: string | null;

  @Column({ type: 'varchar', nullable: true, select: false })
  request_fingerprint: string | null;

  @Column({ type: 'jsonb', nullable: true, select: false })
  checkout_result: Record<string, unknown> | null;

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer', default: 1 })
  organization_id: number;

  @Column({ type: 'integer', nullable: true })
  user_id: number | null;

  @Column({ type: 'integer' })
  caisse_session_id: number;

  @ManyToOne(() => CaisseSession, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'caisse_session_id' })
  caisse_session: Relation<CaisseSession>;

  @Column({ type: 'integer', nullable: true })
  customer_id: number | null;

  @Column({ type: 'enum', enum: SaleStatus, default: SaleStatus.PAID })
  status: SaleStatus;

  @Column({ type: 'enum', enum: PaymentMethod })
  payment_method: PaymentMethod;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  subtotal: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discount: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  total: string;

  @OneToMany(() => SaleItem, (item) => item.sale)
  items: Relation<SaleItem[]>;

  @OneToMany(() => Payment, (payment) => payment.sale)
  payments: Relation<Payment[]>;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp', nullable: true })
  updated_at: Date | null;
}
