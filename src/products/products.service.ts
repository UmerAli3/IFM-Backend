import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { DbService } from '../db/db.service';
import { Prisma } from '@prisma/client';
import { VendorJWTPayload } from '../guards/vendor-auth.guard';
import { FilesService } from '../files/files.service';
import { ProductSortOption } from 'src/constants/enums';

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

  constructor(
    private dbService: DbService,
    private filesService: FilesService,
  ) {}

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
    payload: {
      search?: string;
      vendorId?: number;
      productIds?: number[];
      categoryId?: number;
      sort?: string;
    },
  ) {
    const orderBy: any = [];

    const whereCondition: any = {
      name: payload.search ? { contains: payload.search } : undefined,
      vendorId: payload.vendorId ? payload.vendorId : undefined,
      ...(payload.categoryId
        ? { categories: { some: { id: payload.categoryId } } }
        : {}),
      ...(payload.productIds ? { id: { in: payload.productIds } } : {}),
    };

    if (payload.sort) {
      switch (payload.sort) {
        case ProductSortOption.BEST_SELLING:
          orderBy.push({ orderProducts: { _count: 'desc' } });
          break;
        case ProductSortOption.PRICE_LOW_TO_HIGH:
          orderBy.push({ price: 'asc' });
          break;
        case ProductSortOption.PRICE_HIGH_TO_LOW:
          orderBy.push({ price: 'desc' });
          break;
        case ProductSortOption.OLDEST:
          orderBy.push({ createdAt: 'asc' });
          break;
        case ProductSortOption.LATEST:
          orderBy.push({ createdAt: 'desc' });
          break;
      }
    }

    const data = await this.dbService.product.findMany({
      take: perPage,
      skip: page < 1 ? 0 : (page - 1) * perPage,
      where: whereCondition,
      orderBy,
      select: this._productsSelectQuery,
    });

    for (const product of data) {
      for (const file of product.files) {
        const obj = await this.filesService.getFile(file.id);
        file.url = obj.url;
      }
    }

    return {
      data,
      total: await this.dbService.product.count({
        where: whereCondition,
      }),
      page,
      perPage,
    };
  }

  async findOne(id: number) {
    const product = await this.dbService.product.findUnique({
      where: {
        id,
      },
      select: this._productsSelectQuery,
    });
    return {
      ...product,
      files: await Promise.all(
        product.files.map(
          async (file) => await this.filesService.getFile(file.id),
        ),
      ),
    };
  }

  update(id: number, { categoryIds, ...updateProductDto }: UpdateProductDto) {
    return this.dbService.product.update({
      where: {
        id,
      },
      data: {
        ...updateProductDto,
        categories: {
          set: categoryIds,
        },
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
