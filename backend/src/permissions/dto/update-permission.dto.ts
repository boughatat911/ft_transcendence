import { ArrayNotEmpty, ArrayUnique, IsArray, IsBoolean, IsEnum, ValidateNested } from "class-validator";


import { Section } from "../enums/section.enum.js";
import { userType } from "../../utils/enums.js";
import { Type } from "class-transformer";

export class PermissionDto {

    @IsEnum(Section)
    section: Section;

    @IsBoolean()
    view: boolean;

    @IsBoolean()
    create: boolean;

    @IsBoolean()
    edit: boolean;

    @IsBoolean()
    delete: boolean;
}

export class updatePermissionDto{
    @IsEnum(userType)
    role: userType;


    @IsArray()
    @ArrayNotEmpty()
    @ArrayUnique((item: PermissionDto) => item.section)
    @ValidateNested({each: true})
    @Type(() => PermissionDto)
    permission: PermissionDto[];
}