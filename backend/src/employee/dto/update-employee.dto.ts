import { PartialType } from '@nestjs/mapped-types';
import { InviteEmployeeDto } from './invite-employee.dto.js';

export class UpdateEmployeeDto extends PartialType(InviteEmployeeDto) {}
