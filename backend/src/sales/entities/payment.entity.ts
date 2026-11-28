import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { CURRENT_TIMESTAMP } from "../../utils/constants.js";
import { PaymentMethod } from "../../utils/enums.js";
import { Sale } from "./sale.entity.js";
import type { Relation } from "typeorm";

@Entity({ name: "payments" })
export class Payment {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: "int" })
    sale_id: number;

    @ManyToOne(() => Sale, (sale) => sale.payments, { onDelete: "CASCADE" })
    @JoinColumn({ name: "sale_id" })
    sale: Relation<Sale>;

    @Column({ type: "enum", enum: PaymentMethod, default: PaymentMethod.CASH })
    method: PaymentMethod;

    @Column({ type: "decimal", precision: 12, scale: 2, default: 0.00 })
    amount: number;

    @CreateDateColumn({ type: "timestamp", default: () => CURRENT_TIMESTAMP })
    created_at: Date;

    @UpdateDateColumn({ type: "timestamp", default: () => CURRENT_TIMESTAMP, onUpdate: CURRENT_TIMESTAMP })
    updated_at: Date;
}