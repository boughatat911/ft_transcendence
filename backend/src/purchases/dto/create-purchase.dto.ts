import { IsBoolean, IsEnum, IsIn, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min, Max, MaxLength } from "class-validator";
import { PurchaseStatus } from "../../utils/enums.js";

export class CreatePurchaseDto {
    @IsString()
    @IsNotEmpty({ message: "Supplier name is required" })
    supplier: string;

    @IsOptional()
    @IsString()
    @MaxLength(100, { message: "Product name must be at most 100 characters" })
    product: string;

    @IsOptional()
    @IsInt()
    @Min(1)
    productId?: number;

    @IsNumber()
    @Min(1)
    items: number;

    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0.01, { message: "Selling price must be at least 0.01" })
    @Max(99999999.99, { message: "Selling price is too large" })
    sellingPrice?: number;

    @IsNumber()
    @Min(0.01)
    total: number;

    @IsOptional()
    @IsEnum(PurchaseStatus)
    status?: PurchaseStatus = PurchaseStatus.PENDING;

    @IsOptional()
    @IsString()
    dueDate?: string;

    @IsOptional()
    @IsIn([0, 7, 10, 14, 20], { message: "VAT rate must be 0, 7, 10, 14 or 20" })
    vatRate?: number;

    @IsOptional()
    @IsBoolean()
    vatDeductible?: boolean;

    @IsOptional()
    @IsIn(["cash", "transfer", "check", "card"], { message: "Payment method must be cash, transfer, check or card" })
    paymentMethod?: string;
}

export class UpdatePurchaseStatusDto {
    @IsEnum(PurchaseStatus)
    status: PurchaseStatus;
}
