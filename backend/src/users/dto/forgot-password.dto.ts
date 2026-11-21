
import { IsEmail, IsNotEmpty ,MaxLength } from "class-validator";


export class ForgoPasswordtDto{
    
    @IsEmail()
    @MaxLength(250)
    @IsNotEmpty()
    email : string;
    
}