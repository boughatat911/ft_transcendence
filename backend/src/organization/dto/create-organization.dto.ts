import { IsNotEmpty, IsString, Length } from "class-validator";

export class CreateOrganizationDto {

    @IsString()
    @IsNotEmpty()
    @Length(6, 50)
    organization_name: string;


    @IsString()
    @IsNotEmpty()
    @Length(0, 13)
    phoneNumber : string;

    @IsString()
    @IsNotEmpty()
    @Length(2, 50)
    city: string;

    @IsString()
    @IsNotEmpty()
    @Length(6, 100)
    address: string;
}
