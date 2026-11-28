import { IsArray, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { PaymentMethod, SaleStatus } from "../../utils/enums.js";

export class CreateSaleItemDto {
    @IsOptional()
    @IsNumber()
    productId?: number;

    @IsOptional()
    @IsString()
    productName?: string;

    @IsNumber()
    @Min(1)
    quantity: number;

    @IsNumber()
    @Min(0)
    unitPrice: number;
}

export class CreateSaleDto {
    @IsOptional()
    @IsNumber()
    customerId?: number;

    @IsOptional()
    @IsString()
    customerName?: string;

    @IsOptional()
    @IsEnum(PaymentMethod)
    paymentMethod?: PaymentMethod = PaymentMethod.CASH;

    @IsOptional()
    @IsEnum(SaleStatus)
    status?: SaleStatus = SaleStatus.PAID;

    @IsOptional()
    @IsNumber()
    caisseSessionId?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    discount?: number = 0;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateSaleItemDto)
    items: CreateSaleItemDto[];
}

export class RefundSaleDto {
    @IsOptional()
    @IsNumber()
    @Min(0.01)
    amount?: number;

    @IsOptional()
    @IsString()
    reason?: string;
}