
import { IsEmail, IsNotEmpty, IsString,MaxLength, MinLength } from "class-validator";


export class LoginrDto{
    
    @IsEmail()
    @MaxLength(250)
    @IsNotEmpty()
    email : string;
    

    @IsString()
    @MinLength(6)
    @IsNotEmpty()
    password : string;
} 