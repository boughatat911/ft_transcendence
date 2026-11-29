import { IsNumber, Min } from 'class-validator';

export class OpenCaisseSessionDto {
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  opening_balance: number;
}