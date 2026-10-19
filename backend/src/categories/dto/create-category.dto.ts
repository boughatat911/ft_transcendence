import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

export class CreateCategoryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  organization_id: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;
}
