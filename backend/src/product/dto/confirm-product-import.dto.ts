import { IsUUID } from 'class-validator';
import { ImportProductsDto } from './import-products.dto.js';

export class ConfirmProductImportDto extends ImportProductsDto {
  @IsUUID()
  request_id: string;
}
