import { IsNumber, Min } from 'class-validator';

export class CloseCaisseSessionDto {
  @IsNumber()
  @Min(0)
  final_amount: number;
}