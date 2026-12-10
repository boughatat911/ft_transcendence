import { IsNumber, Min, Max } from 'class-validator';

export class CloseCaisseSessionDto {
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99_999_999.99, {
    message: 'Closing balance cannot exceed 99 999 999.99 MAD.',
  })
  closing_balance: number;
}
