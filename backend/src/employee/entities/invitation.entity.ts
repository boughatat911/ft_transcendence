import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { CURRENT_TIMESTAMP } from "../../utils/constants.js";
import { userType } from "../../utils/enums.js";

@Entity({name : 'invitations'})
export class invitation {

    @PrimaryGeneratedColumn()
    id : number;
    
    @Column({type: "varchar", unique: true, length: 64, nullable: true})
    token: string | null;
    
    @Column({type: "enum", enum: userType})
    role : userType;

    @Column({type: "varchar", length: 250})
    email: string;

    @Column({ type: "int" })
    organization_id: number;

    @Column({type: "timestamp"})
    DateExperation: Date;

    @Column({ type: "timestamp", nullable: true })
    acceptedAt: Date | null;

    @CreateDateColumn({type : 'timestamp', default : () => CURRENT_TIMESTAMP})
    createDat : Date;
    
    @UpdateDateColumn({type : 'timestamp', default : () => CURRENT_TIMESTAMP, onUpdate : CURRENT_TIMESTAMP})
    updateDat : Date;
}