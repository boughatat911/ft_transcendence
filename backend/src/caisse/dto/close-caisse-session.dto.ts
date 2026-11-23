import { IsNumber, Min } from 'class-validator';

export class CloseCaisseSessionDto {
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  closing_balance: number;
}