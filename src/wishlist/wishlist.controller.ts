import {
  Body,
  Controller,
  Post,
  Get,
  UseGuards,
  Delete,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { AddToWishlistDto, CreateWishlistDto } from './dto/create-wishlist.dto';
import {
  CustomerAuthGuard,
  CustomerJWTPayload,
} from 'src/guards/customer-auth.guard';
import { AuthUser } from 'src/decorators/user.decorator';

@Controller('wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Post('')
  @UseGuards(CustomerAuthGuard)
  async createWishlist(
    @Body() body: CreateWishlistDto,
    @AuthUser() customer: CustomerJWTPayload,
  ) {
    return this.wishlistService.createWishlist(body, customer);
  }

  @Get('self')
  @UseGuards(CustomerAuthGuard)
  async getWishlist(@AuthUser() customer: CustomerJWTPayload) {
    return this.wishlistService.getWishlist(customer.id);
  }

  @Post('add')
  @UseGuards(CustomerAuthGuard)
  async addToWishlist(
    @Body() body: AddToWishlistDto,
    @AuthUser() customer: CustomerJWTPayload,
  ) {
    return this.wishlistService.addToWishlist(customer.id, body);
  }

  @Delete('remove/:productId')
  @UseGuards(CustomerAuthGuard)
  async removeFromWishlist(
    @Param('productId', ParseIntPipe) productId: number,
    @AuthUser() customer: CustomerJWTPayload,
  ) {
    return this.wishlistService.removeFromWishlist(customer.id, productId);
  }
}
