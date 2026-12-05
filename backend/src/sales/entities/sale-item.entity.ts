import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { CURRENT_TIMESTAMP } from "../../utils/constants.js";
import { Sale } from "./sale.entity.js";
import { Product } from "../../product/entities/product.entity.js";
import type { Relation } from "typeorm";

@Entity({ name: "sales_items" })
export class SaleItem {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: "int" })
    sale_id: number;

    @ManyToOne(() => Sale, (sale) => sale.items, { onDelete: "CASCADE" })
    @JoinColumn({ name: "sale_id" })
    sale: Relation<Sale>;

    @Column({ type: "int", nullable: true })
    product_id: number | null;

    @ManyToOne(() => Product, { nullable: true, onDelete: "SET NULL" })
    @JoinColumn({ name: "product_id" })
    product: Relation<Product>;

    @Column({ type: "varchar", length: 250, nullable: true })
    product_name_cache: string | null;

    @Column({ type: "int", default: 1 })
    quantity: number;

    @Column({ type: "decimal", precision: 12, scale: 2 })
    unit_price: number;

    @Column({ type: "smallint", nullable: true })
    vat_rate: number | null;

    @CreateDateColumn({ type: "timestamp", default: () => CURRENT_TIMESTAMP })
    created_at: Date;

    @UpdateDateColumn({ type: "timestamp", default: () => CURRENT_TIMESTAMP, onUpdate: CURRENT_TIMESTAMP })
    updated_at: Date;
}