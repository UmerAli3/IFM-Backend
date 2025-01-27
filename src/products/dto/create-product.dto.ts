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

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  sku: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  description: string;

  @IsNumber()
  price: number;

  @IsNumber()
  stock: number;

  @IsNumber()
  discount: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ArrayOfIds)
  categoryIds: ArrayOfIds[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ArrayOfIds)
  fileIds: ArrayOfIds[];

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

class ArrayOfIds {
  @IsNumber()
  id: number;
}
