import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

export class UpdateAccountDto {
    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(50)
    fullName?: string;

    @IsOptional()
    @IsEmail()
    email?: string;

    @IsOptional()
    @IsString()
    @Matches(/^(\+212\d{9})?$/, { message: "Phone must be empty or in the format +212XXXXXXXXX" })
    phoneNumber?: string;
}

export class ChangePasswordDto {
    @IsString()
    @IsNotEmpty()
    currentPassword: string;

    @IsString()
    @MinLength(8, { message: "New password must be at least 8 characters long." })
    @MaxLength(64, { message: "New password must be at most 64 characters long." })
    newPassword: string;
}
