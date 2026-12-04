import { IsInt, IsNumber, Max, Min } from 'class-validator';

export class AllocationDto {
  @IsInt()
  @Min(1)
  costCenterId: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100)
  percentage: number;
}
