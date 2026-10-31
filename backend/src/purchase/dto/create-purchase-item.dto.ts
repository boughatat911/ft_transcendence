import { Type } from 'class-transformer';
import {
  IsInt,
  IsNumber,
  Min,
} from 'class-validator';

export class CreatePurchaseItemDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  product_id: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  unit_price: number;
}
