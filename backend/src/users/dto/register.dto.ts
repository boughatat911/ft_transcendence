import { IsEmail, IsNotEmpty, IsString, Length, Matches, MaxLength } from "class-validator";

export class RegisterDto {
  @IsEmail()
  @MaxLength(250)
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty({ message: "Password is required" })
  @Matches(/^(?=[\s\S]*[A-Z])(?=[\s\S]*[a-z])(?=[\s\S]*[0-9])[\s\S]{8,64}$/, {
    message:
      "Password must be 8–64 characters and include an uppercase letter (A–Z), a lowercase letter (a–z), and a number (0–9)",
  })
  password: string;

  @IsNotEmpty()
  @IsString()
  @Length(2, 150)
  @Matches(/^\p{L}[\p{L}\p{M}]*(?:[ '’-]\p{L}[\p{L}\p{M}]*)*$/u, {
    message: 'Full name must contain only letters, spaces, apostrophes, or hyphens',
  })
  FullName: string;
}