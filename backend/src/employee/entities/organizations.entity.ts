// export class Employee {}
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { CURRENT_TIMESTAMP } from "../../utils/constants.js";

@Entity({name : 'organizations'})
export class organization {

    @PrimaryGeneratedColumn()
    id : number;
    
    @Column({nullable: true})
    organization_name: string;
    
    @Column({type: "varchar", nullable: true})
    phoneNumber : string;

    @Column({type: "varchar", nullable: true})
    city: string;

    @Column({type: "varchar", length: 300, nullable: true})
    address: string;
    
    @CreateDateColumn({type : 'timestamp', default : () => CURRENT_TIMESTAMP})
    createat : Date;
    
    @UpdateDateColumn({type : 'timestamp', default : () => CURRENT_TIMESTAMP, onUpdate : CURRENT_TIMESTAMP})
    updateDat : Date;

}
