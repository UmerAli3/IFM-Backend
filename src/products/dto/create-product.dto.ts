import {
  IsArray,
  IsNotEmpty,
  IsNumber,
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
}

class ArrayOfIds {
  @IsNumber()
  id: number;
}
