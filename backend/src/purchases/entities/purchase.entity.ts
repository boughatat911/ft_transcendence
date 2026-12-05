import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from "typeorm";
import { CURRENT_TIMESTAMP } from "../../utils/constants.js";
import { PurchaseStatus } from "../../utils/enums.js";
import { Organization } from "../../organization/entities/organization.entity.js";
import { Supplier } from "../../inventory/entities/supplier.entity.js";
import { User } from "../../users/user.Entity.js";
import { PurchaseItem } from "./purchase-item.entity.js";
import type { Relation } from "typeorm";

@Entity({ name: "purchases" })
export class Purchase {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: "varchar", length: 50, unique: true })
    purchase_order_number: string;

    @Column({ type: "int" })
    organization_id: number;

    @ManyToOne(() => Organization, { onDelete: "CASCADE" })
    @JoinColumn({ name: "organization_id" })
    organization: Relation<Organization>;

    @Column({ type: "int", nullable: true })
    supplier_id: number | null;

    @ManyToOne(() => Supplier, { nullable: true, onDelete: "SET NULL" })
    @JoinColumn({ name: "supplier_id" })
    supplier: Relation<Supplier>;

    @Column({ type: "varchar", length: 150, nullable: true })
    supplier_name_cache: string | null;

    @Column({ type: "int", nullable: true })
    user_id: number | null;

    @ManyToOne(() => User, { nullable: true, onDelete: "SET NULL" })
    @JoinColumn({ name: "user_id" })
    user: Relation<User>;

    @Column({ type: "enum", enum: PurchaseStatus, default: PurchaseStatus.PENDING })
    status: PurchaseStatus;

    @Column({ type: "decimal", precision: 12, scale: 2, default: 0.00 })
    subtotal: number;

    @Column({ type: "decimal", precision: 12, scale: 2, default: 0.00 })
    total: number;

    @Column({ type: "int", default: 1 })
    items_count: number;

    @Column({ type: "varchar", length: 100, nullable: true })
    product: string | null;

    @Column({ type: "date", nullable: true })
    due_date: Date | null;

    @Column({ type: "smallint", nullable: true })
    vat_rate: number | null;

    @Column({ type: "boolean", nullable: true })
    vat_deductible: boolean | null;

    @Column({ type: "varchar", length: 20, nullable: true })
    payment_method: string | null;

    @Column({ type: "date", nullable: true })
    paid_at: Date | null;

    @OneToMany(() => PurchaseItem, (item) => item.purchase, { cascade: true })
    items: Relation<PurchaseItem[]>;

    @CreateDateColumn({ type: "timestamp", default: () => CURRENT_TIMESTAMP })
    created_at: Date;

    @UpdateDateColumn({ type: "timestamp", default: () => CURRENT_TIMESTAMP, onUpdate: CURRENT_TIMESTAMP })
    updated_at: Date;
}
