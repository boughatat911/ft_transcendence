import { IsNotEmpty, IsString, maxLength, MaxLength, MinLength } from "class-validator";


export class AcceptInvitationDto {

    @IsString()
    @IsNotEmpty()
    token: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    fullName: string;

    @IsString()
    @MinLength(8)
    @MaxLength(30)
    password: string;
}
