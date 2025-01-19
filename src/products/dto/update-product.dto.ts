import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class UpdateProductDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  sku?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  price?: number;

  @IsOptional()
  @IsNumber()
  stock?: number;

  @IsOptional()
  @IsNumber()
  discount?: number;

  @IsOptional()
  @IsString()
  unitName?: string;

  @IsOptional()
  @IsBoolean()
  isPriceIncTax?: boolean;

  @IsOptional()
  @IsString()
  overview?: string;

  @IsOptional()
  @IsString()
  nutritionalBreakdown?: string;

  @IsOptional()
  @IsString()
  nutritionalBreakdownUnit?: string;

  @IsOptional()
  @IsString()
  allergyInformationWarningInfo?: string;
}
