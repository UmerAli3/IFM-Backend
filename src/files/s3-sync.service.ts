import {
  GetObjectCommand,
  ListObjectsV2Command,
  S3Client,
} from '@aws-sdk/client-s3';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { promises as fs } from 'fs';
import * as path from 'path';
import { pipeline } from 'stream/promises';

@Injectable()
export class S3SyncService {
  private s3Client: S3Client;
  private uploadDir: string;
  private bucketName: string;

  constructor(private configService: ConfigService) {
    this.s3Client = new S3Client({
      region: this.configService.get<string>('AWS_REGION'),
      credentials: {
        accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.get<string>(
          'AWS_SECRET_ACCESS_KEY',
        ),
      },
    });
    this.bucketName = this.configService.get<string>('AWS_S3_BUCKET_NAME');
    this.uploadDir = this.configService.get<string>('UPLOAD_DIR') || 'uploads';
  }

  async downloadEntireBucket() {
    try {
      console.log(
        `Starting download of all S3 files from bucket "${this.bucketName}"...`,
      );

      const listedObjects = await this.s3Client.send(
        new ListObjectsV2Command({
          Bucket: this.bucketName,
        }),
      );

      if (!listedObjects.Contents || listedObjects.Contents.length === 0) {
        console.log('No files found in the S3 bucket.');
        throw new BadRequestException('No files found in the S3 bucket.');
      }

      for (const object of listedObjects.Contents) {
        if (!object.Key) continue;
        await this.downloadSingleFile(object.Key);
      }

      console.log(`All files downloaded successfully to ${this.uploadDir}`);
      return {
        message: `All files downloaded successfully to ${this.uploadDir}`,
      };
    } catch (error) {
      console.error('Error downloading files from S3:', error);
      throw new BadRequestException(
        `Error downloading files from S3: ${error.message}`,
      );
    }
  }

  private async downloadSingleFile(key: string) {
    const getObjectCommand = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });

    const response = await this.s3Client.send(getObjectCommand);
    const bodyStream = response.Body;

    const localPath = path.join(this.uploadDir, key);
    const dir = path.dirname(localPath);

    await fs.mkdir(dir, { recursive: true });

    const writableStream = await fs
      .open(localPath, 'w')
      .then((fileHandle) => fileHandle.createWriteStream());
    await pipeline(bodyStream as NodeJS.ReadableStream, writableStream);

    console.log(`Downloaded: ${key}`);
  }
}
