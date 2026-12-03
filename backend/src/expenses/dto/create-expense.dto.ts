import {IsBoolean, IsDateString, IsEnum, IsIn, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Max, MaxLength, Min, ValidateIf} from 'class-validator';
import { CostBehavior, PaymentMethod, PaymentStatus } from '../expense.enums.js';

export class CreateExpenseDto {
  @IsDateString({ strict: true })
  date: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  receiptNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  supplier?: string;

  @IsOptional()
  @IsString()
  note?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  categoryName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  accountCode: string;

  @IsBoolean()
  isEquipment: boolean;

  @IsInt()
  @Min(0)
  @Max(30)
  usefulLifeYears: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(9999999999.99)
  amountHT: number;

  @IsIn([0, 7, 10, 14, 20])
  vatRate: number;

  @IsBoolean()
  vatDeductible: boolean;

  @IsEnum(PaymentStatus)
  paymentStatus: PaymentStatus;

  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @ValidateIf((dto: CreateExpenseDto) => dto.paymentStatus === PaymentStatus.UNPAID)
  @IsDateString({ strict: true })
  dueDate?: string;

  @IsEnum(CostBehavior)
  costBehavior: CostBehavior;
}
