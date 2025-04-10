import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { BadRequestException, Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { v4 as uuidv4 } from 'uuid';
import { ConfigService } from '@nestjs/config';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { VendorJWTPayload } from '../guards/vendor-auth.guard';

type UploadResult = {
  success: boolean;
  data: string;
};

@Injectable()
export class FilesService {
  private s3Client: S3Client = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });

  constructor(
    private db: DbService,
    private dbService: DbService,
    private configService: ConfigService,
  ) {}

  async uploadFile(
    file: Express.Multer.File,
    vendor?: VendorJWTPayload,
    productId?: number,
  ) {
    const fileExtension: string = file.originalname.substring(
      file.originalname.lastIndexOf('.'),
    );
    const fileName: string = String(uuidv4()) + fileExtension;
    const bucketName = this.configService.get<string>('AWS_S3_BUCKET_NAME');

    const uploadResponse = await this._s3Upload(
      file,
      bucketName,
      `/vendor-${vendor.id}/files/${fileName}`,
      file.mimetype,
    );

    if (uploadResponse.success) {
      return this.db.file.create({
        data: {
          name: file.originalname,
          type: file.mimetype,
          size: file.size / 1024, // size in KBs
          url: uploadResponse.data,
          productId,
          vendorId: vendor?.id,
        },
      });
    } else {
      throw new BadRequestException('File upload failure...');
    }
  }
  async uploadStoryImage(file: Express.Multer.File, vendor: VendorJWTPayload) {
    const fileExtension: string = file.originalname.substring(
      file.originalname.lastIndexOf('.'),
    );
    const allowedExtensions = ['.png', '.jpg', '.jpeg'];
    if (!allowedExtensions.includes(fileExtension)) {
      throw new BadRequestException(
        'Invalid file type. Only PNG, JPG, and JPEG are allowed.',
      );
    }
    const fileName: string = String(uuidv4()) + fileExtension;
    const bucketName = this.configService.get<string>('AWS_S3_BUCKET_NAME');

    const existingStoryImage = await this.dbService.file.findFirst({
      where: {
        vendorId: vendor.id,
        isStoryImage: true,
      },
    });
    const uploadResponse = await this._s3Upload(
      file,
      bucketName,
      `/vendor-${vendor.id}/files/${fileName}`,
      file.mimetype,
    );

    if (uploadResponse.success) {
      if (existingStoryImage) {
        await this.deleteFile(existingStoryImage.id);
      }
      return this.db.file.create({
        data: {
          name: file.originalname,
          type: file.mimetype,
          size: file.size / 1024,
          url: uploadResponse.data,
          vendorId: vendor?.id,
          isStoryImage: true,
        },
      });
    } else {
      throw new BadRequestException('File upload failure...');
    }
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

    if (fileObj === null) {
      return fileObj;
    } else {
      const bucketName = this.configService.get<string>('AWS_S3_BUCKET_NAME');
      fileObj.url = await this._s3SignedUrl(fileObj.url, bucketName);
      return fileObj;
    }
  }

  async deleteFile(fileId: number) {
    const fileObj = await this.db.file.findFirst({
      where: {
        id: fileId,
      },
    });

    if (fileObj === null) {
      throw new BadRequestException('File not found');
    } else {
      const bucketName = this.configService.get<string>('AWS_S3_BUCKET_NAME');
      const deleteResponse = await this._s3Delete(fileObj.url, bucketName);

      if (deleteResponse) {
        return this.db.file.delete({
          where: {
            id: fileId,
          },
        });
      } else {
        throw new BadRequestException('File delete failure...');
      }
    }
  }

  private async _s3SignedUrl(Key: string, bucketName: string): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: bucketName,
      Key,
    });
    return getSignedUrl(this.s3Client, command, { expiresIn: 300 });
  }

  private async _s3Upload(
    file: Express.Multer.File,
    bucket: string,
    name: string,
    mimetype: string,
  ): Promise<UploadResult> {
    const params = {
      Bucket: bucket,
      Key: name,
      Body: file.buffer,
      ContentType: mimetype,
      ContentDisposition: 'inline',
    };

    try {
      const command = new PutObjectCommand(params);
      await this.s3Client.send(command);
      return {
        success: true,
        data: name,
      };
    } catch (error) {
      console.error('S3 upload error:', error);
      return {
        success: false,
        data: '',
      };
    }
  }

  private async _s3Delete(Key: string, bucketName: string): Promise<boolean> {
    const params = {
      Bucket: bucketName,
      Key,
    };

    try {
      const command = new DeleteObjectCommand(params);
      await this.s3Client.send(command);
      return true;
    } catch (error) {
      console.error('S3 delete error:', error);
      return false;
    }
  }
}
