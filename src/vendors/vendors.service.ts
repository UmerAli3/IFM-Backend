import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { UpdateVendorDto } from './dto/update-vendor.dto';
import { DbService } from '../db/db.service';
import * as bcrypt from 'bcrypt';
import { Prisma, Status } from '@prisma/client';
import { FilesService } from '../files/files.service';
import { EmailService } from '../communication/email.service';

@Injectable()
export class VendorsService {
  private _vendorSelectQuery: Prisma.VendorSelect = {
    id: true,
    name: true,
    email: true,
    phone: true,
    address: true,
    lastLoginAt: true,
    bio: true,
    location: true,
    story: true,
    instagramUrl: true,
    locateUrl: true,
    mapLat: true,
    mapLng: true,
    mapEmbedCode: true,
    deliveryHandling: true,
    hasLocalPickups: true,
    operatingHours: true,
    status: true,
    createdAt: true,
    updatedAt: true,
    files: true,
    acceptedTerms: true,
    isProducerOfTheWeek: true,
  };

  constructor(
    private dbService: DbService,
    private filesService: FilesService,
    private emailService: EmailService,
  ) {}

  async create({ password, ...createVendorDto }: CreateVendorDto) {
    try {
      password = await bcrypt.hash(password, 10);
      const vendor = await this.dbService.vendor.create({
        data: {
          ...createVendorDto,
          password,
        },
        select: this._vendorSelectQuery,
      });
      // Send onboarding email (fire and forget or await it)
      this.emailService
        .sendOnboardingEmail(vendor.email, vendor.name)
        .catch((err) => console.error('Onboarding email failed', err));
      return vendor;
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2002') {
          throw new BadRequestException('Email already exists');
        }
      }
      throw e;
    }
  }

  async findAll(
    page: number,
    perPage: number,
    {
      search,
      vendorIds,
      status,
    }: { search?: string; vendorIds?: number[]; status?: Status },
  ) {
    const data = await this.dbService.vendor.findMany({
      take: perPage,
      skip: page < 1 ? 0 : (page - 1) * perPage,
      where: {
        id: {
          in: vendorIds,
        },
        name: {
          contains: search,
        },
        status,
      },
      select: this._vendorSelectQuery,
    });

    for (const vendor of data) {
      const vendorFiles = [];
      for (const file of vendor.files) {
        if (file.productId) {
          continue;
        }
        const obj = await this.filesService.getFile(file.id);
        file.url = obj.url;
        vendorFiles.push(file);
      }
      vendor.files = vendorFiles;
    }

    return {
      data,
      total: await this.dbService.vendor.count({
        where: {
          name: {
            contains: search,
          },
          status,
        },
      }),
      page,
      perPage,
    };
  }

  async findOne(id: number) {
    const vendor = await this.dbService.vendor.findUnique({
      where: {
        id,
      },
      select: this._vendorSelectQuery,
    });

    const vendorFiles = [];
    for (const file of vendor.files) {
      if (file.productId) {
        continue;
      }
      const obj = await this.filesService.getFile(file.id);
      file.url = obj.url;
      vendorFiles.push(file);
    }

    return {
      ...vendor,
      files: vendorFiles,
    };
  }

  async update(
    id: number,
    updateVendorDto: UpdateVendorDto,
    storyImage?: Express.Multer.File,
  ) {
    const data = { ...updateVendorDto };
    if (storyImage) {
      await this.filesService.uploadStoryImage(storyImage, id);
    }
    if (updateVendorDto.password) {
      data.password = await bcrypt.hash(updateVendorDto.password, 10);
    }
    return this.dbService.vendor.update({
      where: {
        id,
      },
      data,
      select: this._vendorSelectQuery,
    });
  }

  remove(id: number) {
    return this.dbService.vendor.delete({
      where: {
        id,
      },
      select: this._vendorSelectQuery,
    });
  }

  async changePassword(id: number, oldPassword: string, newPassword: string) {
    const vendor = await this.dbService.vendor.findUnique({
      where: {
        id,
      },
    });

    if (!bcrypt.compareSync(oldPassword, vendor.password)) {
      throw new BadRequestException('Old password is incorrect');
    }

    return this.dbService.vendor.update({
      where: {
        id,
      },
      data: {
        password: bcrypt.hashSync(newPassword, 10),
      },
    });
  }

  async findProducerOfTheWeek() {
    const vendor = await this.dbService.vendor.findFirst({
      where: {
        isProducerOfTheWeek: true,
      },
      select: { ...this._vendorSelectQuery },
    });
    if (!vendor) {
      throw new NotFoundException('No Producer of the Week found');
    }

    const vendorFiles = [];
    for (const file of vendor.files) {
      if (file.productId) {
        continue;
      }
      const obj = await this.filesService.getFile(file.id);
      file.url = obj.url;
      vendorFiles.push(file);
    }

    return {
      ...vendor,
      files: vendorFiles,
    };
  }

  async makeProducerOfTheWeek(vendorId: number) {
    const existingVendor = await this.dbService.vendor.findUnique({
      where: { id: vendorId },
    });

    if (!existingVendor) {
      throw new NotFoundException(`Vendor with ID ${vendorId} not found`);
    }

    await this.dbService.vendor.updateMany({
      where: { isProducerOfTheWeek: true },
      data: { isProducerOfTheWeek: false },
    });

    const updatedVendor = await this.dbService.vendor.update({
      where: { id: vendorId },
      data: { isProducerOfTheWeek: true },
    });

    return {
      message: 'Vendor is now Producer of the Week',
      vendor: updatedVendor,
    };
  }
}
