import { IsDateString, IsNumber, Max, Min } from 'class-validator';

export class CreateStockCountDto {
  @IsDateString({ strict: true })
  countDate: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(9999999999)
  stockValue: number;
}
