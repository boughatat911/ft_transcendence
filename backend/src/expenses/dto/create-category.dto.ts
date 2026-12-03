import { IsEnum, IsIn, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { CostBehavior } from '../expense.enums.js';

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsNotEmpty()
  accountCode: string;

  @IsIn([0, 7, 10, 14, 20])
  defaultVatRate: number;

  @IsEnum(CostBehavior)
  defaultBehavior: CostBehavior;
}
