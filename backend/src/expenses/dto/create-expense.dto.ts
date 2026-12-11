import {ArrayMaxSize, IsArray, IsBoolean, IsDateString, IsEnum, IsIn, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min, ValidateIf, ValidateNested} from 'class-validator';
import { Type } from 'class-transformer';
import { ChargeType, CostBehavior, PaymentMethod, PaymentStatus } from '../expense.enums.js';
import { AllocationDto } from './allocation.dto.js';
import { equipmentAccounts } from '../chart-of-accounts.js';

export class CreateExpenseDto {
  @IsDateString({ strict: true })
  date: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  receiptNumber?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  supplierId?: number;

  @IsOptional()
  @IsString()
  note?: string;

  @IsBoolean()
  isEquipment: boolean;

  @ValidateIf((dto: CreateExpenseDto) => !dto.isEquipment)
  @IsInt()
  @Min(1)
  categoryId?: number;

  @ValidateIf((dto: CreateExpenseDto) => dto.isEquipment)
  @IsIn(equipmentAccounts.map((account) => account.code))
  equipmentAccountCode?: string;

  @IsInt()
  @Min(0)
  @Max(30)
  usefulLifeYears: number;

  // Optional: a yearly rate in % instead of a number of years (exams often give "15 %").
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  depreciationRate?: number;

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

  @IsEnum(ChargeType)
  chargeType: ChargeType;

  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => AllocationDto)
  allocations: AllocationDto[];
}
