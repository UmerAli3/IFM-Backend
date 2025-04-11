import { IsArray, IsInt } from 'class-validator';

export class CreateWishlistDto {
  @IsArray()
  productIds: number[];
}

export class AddToWishlistDto {
  @IsInt()
  productId: number;
}
