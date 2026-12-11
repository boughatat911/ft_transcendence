import {
    ArrayMaxSize,
    ArrayMinSize,
    IsArray,
    IsIn,
    IsInt,
    IsOptional,
    IsString,
    MaxLength,
    ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { AI_MAX_MESSAGES, AI_MAX_MESSAGE_CHARS } from "../ai.constants.js";

export class PassedDataDto {
    @IsIn(["user", "assistant"])
    role: "user" | "assistant";

    @IsString()
    @MaxLength(AI_MAX_MESSAGE_CHARS, {
        message: `Each message must be at most ${AI_MAX_MESSAGE_CHARS} characters`,
    })
    content: string;
}

export class CreateAiDto {
    @IsArray()
    @ArrayMinSize(1)
    @ArrayMaxSize(AI_MAX_MESSAGES, {
        message: `A conversation can contain at most ${AI_MAX_MESSAGES} messages`,
    })
    @ValidateNested({ each: true })
    @Type(() => PassedDataDto)
    arrays: PassedDataDto[];

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    conversationId?: number;
}
