import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    Index,
} from 'typeorm';

import { ManyToOne, JoinColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../../users/user.Entity.js';

@Entity('activities')
export class Activity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'integer' })
    organization_id: number;

    // Keep this column
    @Column({ type: 'integer', nullable: true })
    user_id: number | null;

    // Add this relation
    @ManyToOne(() => User, { nullable: true })
    @JoinColumn({ name: 'user_id' })
    user: Relation<User>;

    @Column({ type: 'varchar', length: 50 })
    type: string;

    @Column({ type: 'text' })
    description: string;

    @Column({ type: 'jsonb', nullable: true })
    metadata: Record<string, unknown> | null;

    @CreateDateColumn()
    created_at: Date;
}