import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min, MaxLength } from "class-validator";
import { PurchaseStatus } from "../../utils/enums.js";

export class CreatePurchaseDto {
    @IsString()
    @IsNotEmpty({ message: "Supplier name is required" })
    supplier: string;

    @IsOptional()
    @IsString()
    @MaxLength(100, { message: "Product name must be at most 100 characters" })
    product: string;

    @IsNumber()
    @Min(1)
    items: number;

    @IsNumber()
    @Min(0.01)
    total: number;

    @IsOptional()
    @IsEnum(PurchaseStatus)
    status?: PurchaseStatus = PurchaseStatus.PENDING;

    @IsOptional()
    @IsString()
    dueDate?: string;
}

export class UpdatePurchaseStatusDto {
    @IsEnum(PurchaseStatus)
    status: PurchaseStatus;
}
