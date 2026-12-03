import { IsIn, IsOptional } from 'class-validator';

export class ExportProductsDto {
  @IsOptional()
  @IsIn(['csv', 'json'])
  format: 'csv' | 'json' = 'csv';
}
