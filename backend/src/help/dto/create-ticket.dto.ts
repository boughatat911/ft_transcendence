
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
    
    @Transform(trim) @IsString() @MinLength(3) @MaxLength(150) @IsNotEmpty()
    subject: string;

    @Transform(trim) @IsString() @IsNotEmpty() @MinLength(10) @MaxLength(5000)
    message: string;

    @IsString()
    @IsIn(['normal', 'high'])
    priority: 'normal' | 'high';
}
