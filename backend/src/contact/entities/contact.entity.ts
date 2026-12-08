import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
} from 'typeorm';

export enum ContactMessageStatus {
    NEW = 'new',
    IN_PROGRESS = 'in_progress',
    RESOLVED = 'resolved',
}

@Entity('contact_messages')
export class ContactMessage {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 150 })
    name: string;

    @Column({ type: 'varchar', length: 250 })
    email: string;

    @Column({ type: 'varchar', length: 200 })
    subject: string;

    @Column({ type: 'text' })
    message: string;

    @Column({
        type: 'enum',
        enum: ContactMessageStatus,
        default: ContactMessageStatus.NEW,
    })
    status: ContactMessageStatus;

    @CreateDateColumn({ type: 'timestamp' })
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamp' })
    updated_at: Date;
}