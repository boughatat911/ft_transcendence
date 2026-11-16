import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
  ArrayMaxSize,
} from 'class-validator';

export class AllocationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  costCenterId: string;
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  costCenterName: string;
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100)
  percentage: number;
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  amount: number;
}

export class CreateExpenseDto {
  @IsUUID()
  id: string;
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date: string;
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  dueDate: string;
  @IsString()
  @MaxLength(1000)
  receiptNumber: string;
  @IsString()
  @MaxLength(1000)
  supplier: string;
  @IsString()
  @MaxLength(1000)
  note: string;
  @IsString()
  @MaxLength(1000)
  @IsNotEmpty()
  categoryName: string;
  @IsString()
  @MaxLength(1000)
  @IsNotEmpty()
  accountCode: string;
  @IsBoolean()
  isEquipment: boolean;
  @IsBoolean()
  vatDeductible: boolean;
  @IsInt()
  @Min(0)
  @Max(100)
  usefulLifeYears: number;
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(99999999.99)
  amountHT: number;
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  vatRate: number;
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  vatAmount: number;
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  amountTTC: number;
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  costAmount: number;
  @IsIn(['paid', 'unpaid'])
  paymentStatus: string;
  @IsIn(['cash', 'card', 'transfer', 'check'])
  paymentMethod: string;
  @IsIn(['fixed', 'variable'])
  costBehavior: string;
  @IsIn(['direct', 'indirect', 'excluded'])
  chargeType: string;
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => AllocationDto)
  allocations: AllocationDto[];
}
