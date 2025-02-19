import {
  IsArray,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { DeliveryMethod, PaymentMethod } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateOrderDto {
  @IsOptional()
  @IsString()
  displayName?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsString()
  address: string;

  @IsString()
  city: string;

  @IsOptional()
  @IsString()
  nearestLandmark: string;

  @IsOptional()
  @IsString()
  couponCode?: string;

  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @IsEnum(DeliveryMethod)
  deliveryMethod: DeliveryMethod;

  @IsArray()
  @ValidateNested({
    each: true,
  })
  @Type(() => ProductIdQuantity)
  productIds: ProductIdQuantity[];
}

export class ProductIdQuantity {
  @IsNumber()
  id: number;

  @IsNumber()
  quantity: number;
}
