import { BadRequestException, Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { v4 as uuidv4 } from 'uuid';
import { ConfigService } from '@nestjs/config';
import { VendorJWTPayload } from '../guards/vendor-auth.guard';
import { promises as fs } from 'fs';
import * as path from 'path';

@Injectable()
export class FilesService {
  private uploadDir: string;

  constructor(
    private db: DbService,
    private dbService: DbService,
    private configService: ConfigService,
  ) {
    this.uploadDir = this.configService.get<string>('UPLOAD_DIR') || 'uploads';
    // Ensure the upload directory exists
    fs.mkdir(this.uploadDir, { recursive: true });
  }

  async uploadFile(
    file: Express.Multer.File,
    vendor?: VendorJWTPayload,
    productId?: number,
  ) {
    const fileExtension: string = path.extname(file.originalname);
    const fileName: string = String(uuidv4()) + fileExtension;
    const filePath = path.join(this.uploadDir, `vendor-${vendor.id}`, 'files');

    await fs.mkdir(filePath, { recursive: true });

    const fullFilePath = path.join(filePath, fileName);
    await fs.writeFile(fullFilePath, file.buffer);

    const relativePath = path.relative(process.cwd(), fullFilePath);

    return this.db.file.create({
      data: {
        name: file.originalname,
        type: file.mimetype,
        size: file.size / 1024, // size in KBs
        url: relativePath.replace(/\\/g, '/'), // For Windows compatibility
        productId,
        vendorId: vendor?.id,
      },
    });
  }

  async uploadStoryImage(file: Express.Multer.File, vendorId: number) {
    const fileExtension: string = path.extname(file.originalname);
    const allowedExtensions = ['.png', '.jpg', '.jpeg'];

    if (!allowedExtensions.includes(fileExtension)) {
      throw new BadRequestException(
        'Invalid file type. Only PNG, JPG, and JPEG are allowed.',
      );
    }

    const fileName: string = String(uuidv4()) + fileExtension;
    const filePath = path.join(this.uploadDir, `vendor-${vendorId}`, 'files');

    await fs.mkdir(filePath, { recursive: true });

    const fullFilePath = path.join(filePath, fileName);
    await fs.writeFile(fullFilePath, file.buffer);

    const relativePath = path.relative(process.cwd(), fullFilePath);

    const existingStoryImage = await this.dbService.file.findFirst({
      where: {
        vendorId: vendorId,
        isStoryImage: true,
      },
    });

    if (existingStoryImage) {
      await this.deleteFile(existingStoryImage.id);
    }

    return this.db.file.create({
      data: {
        name: file.originalname,
        type: file.mimetype,
        size: file.size / 1024,
        url: relativePath.replace(/\\/g, '/'),
        vendorId: vendorId,
        isStoryImage: true,
      },
    });
  }

  async findAll(page: number, perPage: number, search: string) {
    return {
      data: await this.dbService.file.findMany({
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

  async getFile(fileId: number, vendor?: VendorJWTPayload) {
    const fileObj = await this.db.file.findFirst({
      where: {
        id: fileId,
        vendorId: vendor?.id,
      },
    });

    if (!fileObj) {
      return null;
    }

    // For local files, just return the relative URL
    return fileObj;
  }

  async deleteFile(fileId: number) {
    const fileObj = await this.db.file.findFirst({
      where: { id: fileId },
    });

    if (!fileObj) {
      throw new BadRequestException('File not found');
    }

    const absolutePath = path.join(process.cwd(), fileObj.url);

    try {
      await fs.unlink(absolutePath);
    } catch (error) {
      console.error('File delete error:', error);
      throw new BadRequestException('File delete failure...');
    }

    return this.db.file.delete({
      where: { id: fileId },
    });
  }
}
