import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

@Entity('expenses')
export class Expense {
  @PrimaryColumn({ type: 'integer' })
  organization_id: number;

  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @Column({ type: 'jsonb' })
  data: Record<string, unknown>;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;
}
