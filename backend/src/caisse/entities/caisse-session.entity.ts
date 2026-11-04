import {
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('caisse_sessions')
@Index(['organization_id', 'is_active'])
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

  @Column({ type: 'boolean', default: true })
  is_active: boolean;
}