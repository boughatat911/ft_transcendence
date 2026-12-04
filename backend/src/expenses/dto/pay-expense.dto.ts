import { IsDateString, IsEnum } from 'class-validator';
import { PaymentMethod } from '../expense.enums.js';

export class PayExpenseDto {
  @IsDateString({ strict: true })
  paidAt: string;

  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;
}
