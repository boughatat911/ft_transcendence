import { IsDateString, IsEnum, IsNumber, Max, Min } from 'class-validator';
import { LegalForm } from '../entities/opening-balance.entity.js';

export class CreateOpeningBalanceDto {
  @IsEnum(LegalForm)
  legalForm: LegalForm;

  @IsDateString({ strict: true })
  startDate: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(9999999999)
  cashAmount: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(9999999999)
  bankAmount: number;
}
