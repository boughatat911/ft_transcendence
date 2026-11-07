import {
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('caisse_sessions')
@Index('one_open_caisse_per_organization', ['organization_id'], {
  unique: true,
  where: 'is_active',
})
export class CaisseSession {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer', default: 1 })
  organization_id: number;

  @Column({ type: 'integer', nullable: true })
  user_id: number | null;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  open_time: Date;

  @Column({ type: 'timestamp', nullable: true })
  close_time: Date | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  opening_balance: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  closing_balance: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  expected_balance: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  difference: number;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;
}