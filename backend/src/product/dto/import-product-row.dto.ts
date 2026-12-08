import { Transform } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsNumberString,
  IsString,
  Matches,
  MaxLength,
  Min,
  Max,
  IsIn,
} from 'class-validator';

export class ImportProductRowDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(100)
  category: string = '';

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(2000)
  description: string = '';

  @IsNumberString({ no_symbols: false })
  @Matches(/^\d{1,8}(\.\d{1,2})?$/)
  purchase_price: string;

  @IsNumberString({ no_symbols: false })
  @Matches(/^\d{1,8}(\.\d{1,2})?$/)
  @Matches(/[1-9]/, { message: 'Selling price must be at least 0.01' })
  selling_price: string;

  @IsInt()
  @IsIn([0, 7, 10, 14, 20], {
    message: 'VAT rate must be 0, 7, 10, 14 or 20.',
  })
  vat_rate: number = 20;

  @IsInt()
  @Min(0)
  @Max(2147483647)
  stock_quantity: number;

  @IsInt()
  @Min(0)
  @Max(2147483647)
  minimum_stock: number;
}
