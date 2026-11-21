import { IsNotEmpty, IsString, Length } from "class-validator";

export class CreateOrganizationDto {

    @IsString()
    @IsNotEmpty()
    @Length(6, 50)
    organization_name: string;


    @IsString()
    @IsNotEmpty()
    phoneNumber : string;

    @IsString()
    @IsNotEmpty()
    city: string;

    @IsString()
    @IsNotEmpty()
    address: string;
}
