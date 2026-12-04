import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateCostCenterDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;
}
