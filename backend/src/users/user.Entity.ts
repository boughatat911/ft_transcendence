import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

import { CURRENT_TIMESTAMP } from "../utils/constants.js"

import { userType } from "../utils/enums.js"

@Entity({name : 'users'})
export class User {

    @PrimaryGeneratedColumn()
    id : number;
    
    @Column({type : "varchar", length : 150, nullable : true})
    username : string;
    
    @Column({type : "varchar", length : 250, unique : true})
    email : string;
    
    @Column({})
    password : string;
    
    @Column({type: "varchar", nullable: true})
    phoneNumber : string;
    
    @Column({type : 'enum', enum : userType, default: userType.ADMIN})
    role : userType;

    @Column({default : false})
    isAccountVerified : boolean;
    
    @Column({nullable: true})
    organization_id : number;

    @CreateDateColumn({type : 'timestamp', default : () => CURRENT_TIMESTAMP})
    createat : Date;
    
    @UpdateDateColumn({type : 'timestamp', default : () => CURRENT_TIMESTAMP, onUpdate : CURRENT_TIMESTAMP})
    updateDat : Date;

}