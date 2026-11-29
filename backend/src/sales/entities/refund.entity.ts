import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from "typeorm";
import { CURRENT_TIMESTAMP } from "../../utils/constants.js";
import { Sale } from "./sale.entity.js";
import { User } from "../../users/user.Entity.js";
import type { Relation } from "typeorm";

@Entity({ name: "refunds" })
export class Refund {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: "int" })
    sale_id: number;

    @ManyToOne(() => Sale, (sale) => sale.refunds, { onDelete: "CASCADE" })
    @JoinColumn({ name: "sale_id" })
    sale: Relation<Sale>;

    @Column({ type: "int", nullable: true })
    user_id: number | null;

    @ManyToOne(() => User, { nullable: true, onDelete: "SET NULL" })
    @JoinColumn({ name: "user_id" })
    user: Relation<User>;

    @Column({ type: "int", nullable: true })
    processed_by: number | null;

    @Column({ type: "decimal", precision: 12, scale: 2 })
    amount: number;

    @Column({ type: "varchar", length: 255, nullable: true })
    reason: string | null;

    @CreateDateColumn({ type: "timestamp", default: () => CURRENT_TIMESTAMP })
    created_at: Date;
}