import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";

import { CURRENT_TIMESTAMP } from "../utils/constants.js"

import { userType } from "../utils/enums.js"
import { Exclude } from "class-transformer";
import { Organization } from "../organization/entities/organization.entity.js";
import type { Relation } from "typeorm";


@Entity({ name: 'users' })
export class User {

    @PrimaryGeneratedColumn()
    id : number;
    
    @Column({type : "varchar", length : 150, nullable : true})
    FullName : string;
    
    @Column({type : "varchar", length : 250, unique : true, nullable: true})
    email : string | null;
    
    @Column({type: "varchar", nullable: true})
    @Exclude()
    password: string | null;

    @Column({type: "varchar", nullable: true, unique: true})
    googleId:string | null;
    
    @Column({type: "varchar", nullable: true})
    phoneNumber : string | null;

    @Column({type: "timestamptz", nullable: true, default: null})
    removed_at: Date | null;
    
    @Column({type : 'enum', enum : userType, default: userType.ADMIN})
    role : userType;

    @Column({ default: false })
    isAccountVerified: boolean;

    @Exclude()
    @Column({nullable: true, default: null, type: 'varchar', select: false})
    verificationToken: string | null;

    @Exclude()
    @Column({ type: "varchar", nullable: true, default: null, select: false })
    resetPasswordToken: string | null;

    @Column({ type: "int", nullable: true })
    organization_id: number | null;

    @ManyToOne(() => Organization, { nullable: true })
    @JoinColumn({ name: "organization_id" })
    organization: Relation<Organization>;

    @Column({ type: "timestamptz", nullable: true })
    lastseen: Date | null;

    @CreateDateColumn({ type: 'timestamp', default: () => CURRENT_TIMESTAMP })
    createDat: Date;

    @UpdateDateColumn({ type: 'timestamp', default: () => CURRENT_TIMESTAMP, onUpdate: CURRENT_TIMESTAMP })
    updateDat: Date;

    @Column({ type: 'varchar', nullable: true })
    profile_picture: string | null;

    @Column({ type: 'varchar', nullable: true })
    profile_picture_public_id: string | null;
}