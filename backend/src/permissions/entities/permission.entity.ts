import { Entity, Unique, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

import { Section } from "../enums/section.enum.js";
import { userType } from "../../utils/enums.js";

@Entity({name: "role_permission"})
@Unique(["organization_id", "role", "section"])
export class Permission{

    @PrimaryGeneratedColumn()
    id: number;

    @Column({type: "int"})
    organization_id: number;

    @Column({type: "enum", enum: userType})
    role: userType

    @Column({type: "enum", enum: Section})
    section: Section;

    @Column({default: false})
    view: boolean;

    @Column({default: false})
    create: boolean;

    @Column({default: false})
    delete: boolean;

    @Column({default: false})
    edit: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}