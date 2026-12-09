import { IsEmail, IsEnum } from 'class-validator';
import { userType } from '../../utils/enums.js';

export const inviteableRoles = [
    userType.ACCOUNTANT,
    userType.MANAGER,
    userType.CACHIER,
];

export class InviteEmployeeDto {
    @IsEmail()
    email: string;

    @IsEnum(inviteableRoles)
    role: userType;
}