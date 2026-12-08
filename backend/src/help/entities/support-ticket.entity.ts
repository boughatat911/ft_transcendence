import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm';

import { User } from '../../users/user.Entity.js';

@Entity({ name: 'support_tickets' })
export class SupportTicket {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'int' })
    user_id: number;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'user_id' })
    user: User;

    @Column({ type: 'varchar', length: 150 })
    subject: string;

    @Column({ type: 'text' })
    message: string;

    @Column({ type: 'varchar', length: 10, default: 'normal' })
    priority: 'normal' | 'high';

    @Column({ type: 'varchar', length: 10, default: 'open' })
    status: 'open' | 'approved';

    @CreateDateColumn({ type: 'timestamptz' })
    created_at: Date;
}
