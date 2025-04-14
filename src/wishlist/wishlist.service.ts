import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DbService } from 'src/db/db.service';
import { CustomerJWTPayload } from 'src/guards/customer-auth.guard';
import { AddToWishlistDto, CreateWishlistDto } from './dto/create-wishlist.dto';
import { Prisma } from '@prisma/client';
import { FilesService } from 'src/files/files.service';

@Injectable()
export class WishlistService {
  private _productsSelectQuery: Prisma.ProductSelect = {
    id: true,
    sku: true,
    name: true,
    description: true,
    price: true,
    stock: true,
    discount: true,
    unitName: true,
    isPriceIncTax: true,
    overview: true,
    nutritionalBreakdown: true,
    nutritionalBreakdownUnit: true,
    allergyInformationWarningInfo: true,
    vendor: {
      select: {
        id: true,
        name: true,
      },
    },
    categories: {
      select: {
        id: true,
        name: true,
      },
    },
    files: {
      select: {
        id: true,
        url: true,
      },
    },
  };
  constructor(
    private dbService: DbService,
    private fileService: FilesService,
  ) {}

  async createWishlist(
    payload: CreateWishlistDto,
    customer: CustomerJWTPayload,
  ) {
    const { productIds } = payload;

    const existingWishlist = await this.dbService.wishlist.findUnique({
      where: { customerId: customer.id },
    });

    if (existingWishlist) {
      throw new HttpException(
        'Wishlist already exists',
        HttpStatus.BAD_REQUEST,
      );
    }

    const wishlist = await this.dbService.wishlist.create({
      data: {
        customerId: customer.id,
        items: {
          create: productIds.map((productId) => ({
            productId,
          })),
        },
      },
    });

    return wishlist;
  }

  async getWishlist(customerId: string) {
    const wishlist = await this.dbService.wishlist.findUnique({
      where: { customerId },
      include: {
        items: { include: { product: { select: this._productsSelectQuery } } },
      },
    });

    if (!wishlist) {
      throw new NotFoundException('Wishlist not found');
    }

    for (const item of wishlist.items) {
      for (const file of item.product.files) {
        const obj = await this.fileService.getFile(file.id);
        file.url = obj.url;
      }
    }

    return wishlist;
  }

  async addToWishlist(customerId: string, payload: AddToWishlistDto) {
    const { productId } = payload;

    const product = await this.dbService.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new HttpException('Product not found', HttpStatus.NOT_FOUND);
    }

    let wishlist = await this.dbService.wishlist.findUnique({
      where: { customerId },
    });

    if (!wishlist) {
      wishlist = await this.dbService.wishlist.create({
        data: {
          customerId,
          items: {
            create: [{ productId }],
          },
        },
      });
    } else {
      const existingItem = await this.dbService.wishlistItems.findFirst({
        where: { wishlistId: wishlist.id, productId },
      });

      if (existingItem) {
        throw new HttpException(
          'Product already exists in the wishlist',
          HttpStatus.BAD_REQUEST,
        );
      }

      await this.dbService.wishlistItems.create({
        data: {
          wishlistId: wishlist.id,
          productId,
        },
      });
    }

    return wishlist;
  }

  async removeFromWishlist(customerId: string, productId: number) {
    const wishlist = await this.dbService.wishlist.findUnique({
      where: { customerId },
    });

    if (!wishlist) {
      throw new NotFoundException('Wishlist not found');
    }

    const item = await this.dbService.wishlistItems.findFirst({
      where: { wishlistId: wishlist.id, productId },
    });

    if (!item) {
      throw new NotFoundException('Item not found in the wishlist');
    }

    await this.dbService.wishlistItems.delete({
      where: { id: item.id },
    });

    return { message: 'Item removed from wishlist' };
  }
}
