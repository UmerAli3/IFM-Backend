import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { DeliveryMethod, PaymentMethod } from '@prisma/client';
import { Type } from 'class-transformer';

export class CreateOrderDto {
  @IsString()
  address: string;

  @IsString()
  city: string;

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

class ProductIdQuantity {
  @IsNumber()
  id: number;

  @IsNumber()
  quantity: number;
}
