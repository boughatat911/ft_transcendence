import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { CURRENT_TIMESTAMP } from "../../utils/constants.js";
import { Purchase } from "./purchase.entity.js";
import { Product } from "../../product/entities/product.entity.js";
import type { Relation } from "typeorm";

@Entity({ name: "purchase_items" })
export class PurchaseItem {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: "int" })
    purchase_id: number;

    @ManyToOne(() => Purchase, (purchase) => purchase.items, { onDelete: "CASCADE" })
    @JoinColumn({ name: "purchase_id" })
    purchase: Relation<Purchase>;

    @Column({ type: "int", nullable: true })
    product_id: number | null;

    @ManyToOne(() => Product, { nullable: true, onDelete: "SET NULL" })
    @JoinColumn({ name: "product_id" })
    product: Relation<Product>;

    @Column({ type: "varchar", length: 250, nullable: true })
    product_name_cache: string | null;

    @Column({ type: "int", default: 1 })
    quantity: number;

    @Column({ type: "decimal", precision: 12, scale: 2, default: 0.00 })
    unit_cost: number;

    @CreateDateColumn({ type: "timestamp", default: () => CURRENT_TIMESTAMP })
    created_at: Date;

    @UpdateDateColumn({ type: "timestamp", default: () => CURRENT_TIMESTAMP, onUpdate: CURRENT_TIMESTAMP })
    updated_at: Date;
}
