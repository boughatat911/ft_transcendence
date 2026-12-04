
import {
    IsNotEmpty,
    IsString,
    MaxLength,
    MinLength,
    IsIn,
} from 'class-validator';
import { Transform } from 'class-transformer';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;
export class CreateTicketDto {
    
    @Transform(trim) @IsString() @MinLength(3) @MaxLength(50) @IsNotEmpty()
    subject: string;

    @Transform(trim) @IsString() @IsNotEmpty() @MinLength(10) @MaxLength(1000)
    message: string;

    @IsString()
    @IsIn(['normal', 'high'])
    priority: 'normal' | 'high';
}
