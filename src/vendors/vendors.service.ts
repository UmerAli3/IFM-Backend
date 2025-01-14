import { Injectable } from '@nestjs/common';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { UpdateVendorDto } from './dto/update-vendor.dto';
import { DbService } from '../db/db.service';

@Injectable()
export class VendorsService {
  constructor(private dbService: DbService) {}

  create(createVendorDto: CreateVendorDto) {
    return this.dbService.vendor.create({
      data: {
        ...createVendorDto,
      },
    });
  }

  async findAll(page?: number, perPage?: number, search?: string) {
    return {
      data: await this.dbService.vendor.findMany({
        take: perPage,
        skip: page < 1 ? 0 : (page - 1) * perPage,
        where: {
          name: {
            contains: search,
          },
        },
      }),
      total: await this.dbService.vendor.count({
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
    return this.dbService.vendor.findUnique({
      where: {
        id,
      },
    });
  }

  update(id: number, updateVendorDto: UpdateVendorDto) {
    return this.dbService.vendor.update({
      where: {
        id,
      },
      data: {
        ...updateVendorDto,
      },
    });
  }

  remove(id: number) {
    return this.dbService.vendor.delete({
      where: {
        id,
      },
    });
  }
}
