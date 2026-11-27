import { CreatePurchaseItemDto } from './create-purchase-item.dto.js';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsArray,
  ArrayMinSize,
  ArrayMaxSize,
  ValidateNested,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { PurchaseStatus } from '../entities/purchase.entity.js';

export class CreatePurchaseDto {
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => CreatePurchaseItemDto)
  items?: CreatePurchaseItemDto[];

  // Legacy client hint; organization is resolved from the authenticated user.
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  organization_id?: number;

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
