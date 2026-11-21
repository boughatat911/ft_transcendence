import { IsEmail, IsEnum, IsNotEmpty } from "class-validator";
import { userType } from "../../utils/enums.js";


export class InviteEmployeeDto {

    @IsNotEmpty()
    @IsEmail()
    email: string;

    @IsEnum(userType)
    role:userType
}
