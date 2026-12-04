import { IsEmail, IsNumber, IsOptional, IsString, MaxLength, Min, MinLength } from "class-validator";
import { Transform, Type } from "class-transformer";

const trim = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim() : value;

export class QueryPurchasesDto {
    @IsOptional()
    @IsString()
    status?: string;

    @IsOptional()
    @IsString()
    supplier?: string;

    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    page?: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    pageSize?: number = 4;
}

export class CreateSupplierDto {
    @Transform(trim)
    @IsString()
    @MinLength(2, { message: "Supplier name must be at least 2 characters" })
    @MaxLength(200, { message: "Supplier name must be at most 200 characters" })
    name: string;

    @Transform(trim)
    @IsOptional()
    @IsString()
    @MaxLength(50, { message: "Phone must be at most 50 characters" })
    phone?: string;

    @Transform(trim)
    @IsOptional()
    @IsEmail({}, { message: "Email must be a valid email address" })
    @MaxLength(150, { message: "Email must be at most 150 characters" })
    email?: string;
}
