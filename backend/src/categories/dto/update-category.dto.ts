import { Transform } from 'class-transformer';
import { IsNotEmpty, ValidateIf, IsString, MaxLength } from 'class-validator';

export class UpdateCategoryDto {
  @ValidateIf((_dto, value) => value !== undefined)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;
}
