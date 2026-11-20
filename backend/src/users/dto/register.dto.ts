import { IsEmail, IsNotEmpty, IsOptional, isString, IsString, Length, MaxLength, MinLength } from "class-validator";


export class RegisterDto{
    
    @IsEmail()
    @MaxLength(250)
    @IsNotEmpty()
    email : string;
    

    @IsString()
    @MinLength(6)
    @IsNotEmpty()
    password : string;

    @IsOptional()
    @IsString()
    @Length(2, 150)
    FullName : string


    // @IsString()
    // @IsNotEmpty()
    // // @Length(5, 20)
    // organization_name: string;

} 