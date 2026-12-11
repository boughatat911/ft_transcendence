import { IsNotEmpty, IsString, Length, Matches, MaxLength } from "class-validator";


export class AcceptInvitationDto {

    @IsString()
    @IsNotEmpty()
    token: string;

    @IsString()
    @IsNotEmpty()
    @Length(2, 150)
    fullName: string;

    @IsString()
    @IsNotEmpty({ message: "Password is required" })
    @Matches(/^(?=[\s\S]*[A-Z])(?=[\s\S]*[a-z])(?=[\s\S]*[0-9])[\s\S]{8,64}$/, {
        message:
            "Password must be 8–64 characters and include an uppercase letter (A–Z), a lowercase letter (a–z), and a number (0–9)",
    })
    password: string;
}
