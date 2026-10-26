import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

import { CURRENT_TIMESTAMP } from "../utils/constants.js"

enum userType {
    ADMIN = 'admin',
    MANAGER = 'manager',
    CACHIER = 'cachier'
}

@Entity({name : 'users'})
export class User {

    @PrimaryGeneratedColumn()
    id : number;
    
    @Column({type : "varchar", length : 150, nullable : true})
    username : string;
    
    @Column({type : "varchar", length : 250, unique : true})
    email : string;
    
    @Column()
    password : string;
    
    @Column()
    phoneNumber : string;
    
    @Column({type : 'enum', enum : userType, default: userType.ADMIN})
    role : userType;

    @Column()
    isAccountVerified : boolean;
    
    @Column()
    organization_id : number;

    @CreateDateColumn({type : 'timestamp', default : () => CURRENT_TIMESTAMP})
    createat : Date;
    
    @CreateDateColumn({type : 'timestamp', default : CURRENT_TIMESTAMP, onUpdate : CURRENT_TIMESTAMP})
    updateat : Date;

}