import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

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

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ArrayOfIds)
  categoryIds?: ArrayOfIds[];
}

class ArrayOfIds {
  @IsNumber()
  id: number;
}
