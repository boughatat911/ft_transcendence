import { IsOptional, IsString, IsNumber, Min } from "class-validator";
import { Type } from "class-transformer";

export class QuerySalesDto {
    @IsOptional()
    @IsString()
    dateRange?: string; // 'all' | 'today' | 'thismonth'

    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @IsString()
    employee?: string;

    @IsOptional()
    @IsString()
    payment?: string;

    @IsOptional()
    @IsString()
    status?: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    page?: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    pageSize?: number = 5;
}