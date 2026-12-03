import { IsNotEmpty, IsNumber, IsString, Max, MaxLength, Min } from 'class-validator';

export class AllocationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  costCenterName: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(100)
  percentage: number;
}
