import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { CURRENT_TIMESTAMP } from "../../utils/constants.js";
import { User } from "../../users/user.Entity.js";
import { ManyToOne, JoinColumn } from "typeorm";
import type { Relation } from "typeorm";


@Entity({ name: "organizations" })
export class Organization {
    @PrimaryGeneratedColumn()
    id : number;

    @Column({ nullable: true, unique: true })
    organization_name: string;

    @Column({type: "varchar", nullable: true})
    phoneNumber : string;

    @Column({type: "varchar", nullable: true})
    city: string;

    @Column({type: "varchar", length: 300, nullable: true})
    address: string;

    @Column({ type: "varchar", length: 10, default: "MAD" })
    currency: string;

    @Column({ type: "varchar", length: 10, default: "en" })
    language: string;

    @Column({ type: "boolean", default: false })
    rtl: boolean;

    @Column({ type: "varchar", length: 20, default: "DD/MM/YYYY" })
    date_format: string;

    @Column({ type: "boolean", default: true })
    notify_low_stock: boolean;

    @Column({ type: "boolean", default: true })
    notify_daily_caisse: boolean;

    @Column({ type: "boolean", default: true })
    notify_refunds: boolean;

    @Column({ type: "boolean", default: false })
    notify_weekly_digest: boolean;

    @Column({ type: "varchar", nullable: true })
    business_type: string;

    @Column({ type: "int" })
    ownerUserId: number;

    @ManyToOne(() => User)
    @JoinColumn({ name: "ownerUserId" })
    owner: Relation<User>;

    @CreateDateColumn({type : 'timestamp', default : () => CURRENT_TIMESTAMP})
    createDat : Date;

    @UpdateDateColumn({type : 'timestamp', default : () => CURRENT_TIMESTAMP, onUpdate : CURRENT_TIMESTAMP})
    updateDat : Date;
}