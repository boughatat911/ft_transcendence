import { IsEmail, IsNotEmpty, IsOptional, IsString, Length, MaxLength, MinLength } from "class-validator";


export class updateUserDto{
    
    @IsEmail()
    @MaxLength(250)
    @IsNotEmpty()
    @IsOptional()
    email?: string;
    

    @IsString()
    @MinLength(6)
    @IsNotEmpty()
    @IsOptional()
    password? : string;

    @IsOptional()
    @IsString()
    @Length(2, 150)
    @IsOptional()
    username? : string
    
}