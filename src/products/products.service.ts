import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { DbService } from '../db/db.service';
import { VendorJWTPayload } from '../decorators/user.decorator';
import { Prisma } from '@prisma/client';

@Injectable()
export class ProductsService {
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

  constructor(private dbService: DbService) {}

  create(
    { categoryIds, fileIds, ...createProductDto }: CreateProductDto,
    vendor: VendorJWTPayload,
  ) {
    return this.dbService.product.create({
      data: {
        vendorId: vendor.id,
        ...createProductDto,
        categories: {
          connect: categoryIds,
        },
        files: {
          connect: fileIds,
        },
      },
      select: this._productsSelectQuery,
    });
  }

  async findAll(
    page: number,
    perPage: number,
    { search, vendorId }: { search?: string; vendorId?: number },
  ) {
    return {
      data: await this.dbService.product.findMany({
        take: perPage,
        skip: page < 1 ? 0 : (page - 1) * perPage,
        where: {
          name: {
            contains: search,
          },
          vendorId,
        },
        select: this._productsSelectQuery,
      }),
      total: await this.dbService.product.count({
        where: {
          name: {
            contains: search,
          },
        },
      }),
      page,
      perPage,
    };
  }

  findOne(id: number) {
    return this.dbService.product.findUnique({
      where: {
        id,
      },
      select: this._productsSelectQuery,
    });
  }

  update(id: number, updateProductDto: UpdateProductDto) {
    return this.dbService.product.update({
      where: {
        id,
      },
      data: {
        ...updateProductDto,
      },
      select: this._productsSelectQuery,
    });
  }

  remove(id: number) {
    return this.dbService.product.delete({
      where: {
        id,
      },
      select: this._productsSelectQuery,
    });
  }
}
