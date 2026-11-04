import { IsNumber, Min } from 'class-validator';

export class OpenCaisseSessionDto {
  @IsNumber()
  @Min(0)
  opening_balance: number;
}