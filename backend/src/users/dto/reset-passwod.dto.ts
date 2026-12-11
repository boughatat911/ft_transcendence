
import { IsNotEmpty, IsNumber, IsString, Matches, MaxLength, Min, MinLength } from "class-validator";


export class ResetPasswordDto{

    @IsString()
    @IsNotEmpty({ message: "Password is required" })
    @Matches(/^(?=[\s\S]*[A-Z])(?=[\s\S]*[a-z])(?=[\s\S]*[0-9])[\s\S]{8,64}$/, {
        message:
            "Password must be 8–64 characters and include an uppercase letter (A–Z), a lowercase letter (a–z), and a number (0–9)",
    })
    newPassword : string;

    @IsNumber()
    @IsNotEmpty()
    @Min(0)
    userId: number;


    @IsString()
    @IsNotEmpty()
    @MinLength(10)
    resetPasswordToken: string;
}