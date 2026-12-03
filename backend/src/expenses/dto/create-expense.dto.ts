import {
  IsBoolean, IsDateString, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min} from 'class-validator';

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
}
