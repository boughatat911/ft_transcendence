import { IsEmail, 
    IsString, 
    IsNotEmpty, 
    MaxLength, 
    MinLength,
    Matches,
} from "class-validator";

export class RegisterDto{
    @IsString()
    @MinLength(3)
    @MaxLength(30)
    @Matches(/^[a-zA-Z0-9_]+$/, {
        message : 'username can contain only letters, numbers, and underscore',
    })
    username! : string;
 
    @IsEmail()
    @MaxLength(254)
    email! : string;

    @IsString()
    @MinLength(8)
    @MaxLength(128)
    password! : string;
}