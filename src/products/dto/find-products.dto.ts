import {
  IsOptional,
  IsString,
  IsInt,
  IsArray,
  IsEnum,
  IsPositive,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ProductSortOption } from 'src/constants/enums';

export class FindAllProductsDto {
  @IsOptional()
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  page: number = 2;

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  perPage: number = 10;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  vendorId?: number;

  @IsOptional()
  @IsArray()
  @Type(() => Number)
  productIds?: number[];

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  categoryId?: number;

  @IsOptional()
  @IsEnum(ProductSortOption)
  sort: ProductSortOption = ProductSortOption.BEST_SELLING;
}
