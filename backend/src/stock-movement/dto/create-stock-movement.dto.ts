import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  NotEquals,
} from 'class-validator';
import { StockMovementType } from '../entities/stock-movement.entity.js';

export class CreateStockMovementDto {
  @IsEnum(StockMovementType)
  type: StockMovementType;

  @Type(() => Number)
  @IsInt()
  @NotEquals(0)
  quantity: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  user_id?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  reference_id?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}
