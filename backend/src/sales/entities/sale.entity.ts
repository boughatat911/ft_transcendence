import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany, Index } from "typeorm";
import { CURRENT_TIMESTAMP } from "../../utils/constants.js";
import { SaleStatus } from "../../utils/enums.js";
import { PaymentMethod } from "../payment-method.js";
import { Organization } from "../../organization/entities/organization.entity.js";
import { Customer } from "../../inventory/entities/customer.entity.js";
import { User } from "../../users/user.Entity.js";
import { CaisseSession } from "../../caisse/entities/caisse-session.entity.js";
import { SaleItem } from "./sale-item.entity.js";
import { Payment } from "./payment.entity.js";
import { Refund } from "./refund.entity.js";
import type { Relation } from "typeorm";

@Entity({ name: "sales" })
@Index('sales_checkout_request', ['organization_id', 'request_id'], {
    unique: true,
})
export class Sale {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: "uuid", nullable: true })
    request_id: string | null;

    @Column({ type: "varchar", nullable: true })
    request_fingerprint: string | null;

    @Column({ type: "jsonb", nullable: true })
    checkout_result: Record<string, unknown> | null;

    @Column({ type: "varchar", length: 50, unique: true })
    order_number: string;

    @Column({ type: "int" })
    organization_id: number;

    @ManyToOne(() => Organization, { onDelete: "CASCADE" })
    @JoinColumn({ name: "organization_id" })
    organization: Relation<Organization>;

    @Column({ type: "int", nullable: true })
    customer_id: number | null;

    @ManyToOne(() => Customer, { nullable: true, onDelete: "SET NULL" })
    @JoinColumn({ name: "customer_id" })
    customer: Relation<Customer>;

    @Column({ type: "varchar", length: 150, nullable: true })
    customer_name_cache: string | null;

    @Column({ type: "int" })
    user_id: number;

    @ManyToOne(() => User, { onDelete: "CASCADE" })
    @JoinColumn({ name: "user_id" })
    user: Relation<User>;

    @Column({ type: "int", nullable: true })
    caisse_session_id: number | null;

    @ManyToOne(() => CaisseSession, { nullable: true, onDelete: "SET NULL" })
    @JoinColumn({ name: "caisse_session_id" })
    caisse_session: Relation<CaisseSession>;

    @Column({ type: "enum", enum: SaleStatus, default: SaleStatus.PAID })
    status: SaleStatus;

    @Column({ type: "enum", enum: PaymentMethod, default: PaymentMethod.CASH })
    payment_method: PaymentMethod;

    @Column({ type: "decimal", precision: 12, scale: 2, default: 0.00 })
    subtotal: string;

    @Column({ type: "decimal", precision: 12, scale: 2, default: 0.00 })
    discount: string;

    @Column({ type: "decimal", precision: 12, scale: 2, default: 0.00 })
    total: string;

    @OneToMany(() => SaleItem, (item) => item.sale, { cascade: true })
    items: Relation<SaleItem[]>;

    @OneToMany(() => Payment, (payment) => payment.sale, { cascade: true })
    payments: Relation<Payment[]>;

    @OneToMany(() => Refund, (refund) => refund.sale)
    refunds: Relation<Refund[]>;

    @CreateDateColumn({ type: "timestamp", default: () => CURRENT_TIMESTAMP })
    created_at: Date;

    @UpdateDateColumn({ type: "timestamp", default: () => CURRENT_TIMESTAMP, onUpdate: CURRENT_TIMESTAMP })
    updated_at: Date;
}