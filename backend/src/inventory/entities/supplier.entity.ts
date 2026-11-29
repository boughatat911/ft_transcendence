import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { CURRENT_TIMESTAMP } from "../../utils/constants.js";
import { Organization } from "../../organization/entities/organization.entity.js";
import type { Relation } from "typeorm";

@Entity({ name: "suppliers" })
export class Supplier {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: "int" })
    organization_id: number;

    @ManyToOne(() => Organization, { onDelete: "CASCADE" })
    @JoinColumn({ name: "organization_id" })
    organization: Relation<Organization>;

    @Column({ type: "varchar", length: 200 })
    name: string;

    @Column({ type: "varchar", length: 50, nullable: true })
    phone: string | null;

    @Column({ type: "varchar", length: 150, nullable: true })
    email: string | null;

    @CreateDateColumn({ type: "timestamp", default: () => CURRENT_TIMESTAMP })
    created_at: Date;

    @UpdateDateColumn({ type: "timestamp", default: () => CURRENT_TIMESTAMP, onUpdate: CURRENT_TIMESTAMP })
    updated_at: Date;
}