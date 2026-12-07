import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsUUID,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  Max,
  ValidateNested,
} from 'class-validator';
import { PaymentMethod } from '../payment-method.js';

export class CreateSaleItemDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  product_id: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateSaleDto {
  // Required: the till retries a payment with the same ID after a lost
  // response, and the server uses it to avoid charging twice.
  @IsUUID()
  request_id: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  caisse_session_id: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateSaleItemDto)
  items: CreateSaleItemDto[];

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @IsOptional()
  discount?: number;

  @IsEnum(PaymentMethod)
  payment_method: PaymentMethod;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(99_999_999.99, {
    message: 'Maximum amount is 99 999 999.99 MAD.',
  })
  payment_amount: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  customer_id?: number;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  customer_name?: string;
}

export class RefundSaleDto {
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount?: number;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  reason?: string;
}
