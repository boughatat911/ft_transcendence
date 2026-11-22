import { IsArray, IsIn, IsString, ValidateNested } from "class-validator";
import { Type } from "class-transformer";

export class PassedDataDto {
    @IsIn(["user", "assistant"])
    role: "user" | "assistant";

    @IsString()
    content: string;
}

export class CreateAiDto {
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => PassedDataDto)
    arrays: PassedDataDto[];
}