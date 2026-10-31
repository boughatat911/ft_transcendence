import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { PurchaseStatus } from '../entities/purchase.entity.js';

export class CreatePurchaseDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  organization_id: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  supplier_id: number;

  @IsOptional()
  @IsEnum(PurchaseStatus)
  status?: PurchaseStatus;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}
