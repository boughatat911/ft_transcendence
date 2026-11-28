import { IsBoolean, IsNumber, IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class UpdateSettingsDto {
    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(100)
    businessName?: string;

    @IsOptional()
    @IsString()
    businessType?: string;

    @IsOptional()
    @IsString()
    phone?: string;

    @IsOptional()
    @IsString()
    city?: string;

    @IsOptional()
    @IsString()
    @MaxLength(300)
    address?: string;

    @IsOptional()
    @IsString()
    currency?: string;

    @IsOptional()
    @IsString()
    language?: string;

    @IsOptional()
    @IsBoolean()
    rtl?: boolean;

    @IsOptional()
    @IsString()
    dateFormat?: string;

    @IsOptional()
    @IsBoolean()
    notifyLowStock?: boolean;

    @IsOptional()
    @IsBoolean()
    notifyDailyCaisse?: boolean;

    @IsOptional()
    @IsBoolean()
    notifyRefunds?: boolean;

    @IsOptional()
    @IsBoolean()
    notifyWeeklyDigest?: boolean;

    @IsOptional()
    @IsBoolean()
    caisseRequireFloat?: boolean;

    @IsOptional()
    @IsBoolean()
    caisseAutoReceipt?: boolean;

    @IsOptional()
    @IsNumber()
    caisseThreshold?: number;
}
