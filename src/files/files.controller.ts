import {
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { FilesService } from './files.service';
import { VendorAuthGuard, VendorJWTPayload } from '../guards/vendor-auth.guard';
import { AuthUser } from '../decorators/user.decorator';
import { S3SyncService } from './s3-sync.service';

@Controller('files')
export class FilesController {
  constructor(
    private fileService: FilesService,
    private s3SyncService: S3SyncService,
  ) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return this.fileService.uploadFile(file);
  }

  @UseGuards(VendorAuthGuard)
  @Post('vendors/self/upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadVendorFile(
    @UploadedFile() file: Express.Multer.File,
    @AuthUser() vendor: VendorJWTPayload,
  ) {
    return this.fileService.uploadFile(file, vendor);
  }

  @Get('s3-sync')
  async syncS3() {
    return this.s3SyncService.downloadEntireBucket();
  }

  @UseGuards(VendorAuthGuard)
  @Post('vendors/self/upload/story-image')
  @UseInterceptors(FileInterceptor('file'))
  uploadVendorStoryImage(
    @UploadedFile() file: Express.Multer.File,
    @AuthUser() vendor: VendorJWTPayload,
  ) {
    return this.fileService.uploadStoryImage(file, vendor.id);
  }

  @UseGuards(VendorAuthGuard)
  @Get('vendors/self/:fileId')
  async getVendorFile(
    @Param('fileId', ParseIntPipe) fileId: number,
    @AuthUser() vendor: VendorJWTPayload,
  ) {
    const data = await this.fileService.getFile(fileId, vendor);
    if (data === null) {
      throw new NotFoundException('File Not Found');
    } else {
      return data;
    }
  }

  @UseGuards(VendorAuthGuard)
  @Post('products/:productId/upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadProductImage(
    @UploadedFile() file: Express.Multer.File,
    @Param('productId', ParseIntPipe) productId: number,
    @AuthUser() vendor: VendorJWTPayload,
  ) {
    return this.fileService.uploadFile(file, vendor, productId);
  }

  @Get()
  getFiles(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('perPage', new DefaultValuePipe(10), ParseIntPipe) perPage: number,
    @Query('search', new DefaultValuePipe('')) search: string,
  ) {
    return this.fileService.findAll(page, perPage, search);
  }

  @Get(':fileId')
  async getFile(@Param('fileId', ParseIntPipe) fileId: number) {
    const data = await this.fileService.getFile(fileId);
    if (data === null) {
      throw new NotFoundException('File Not Found');
    } else {
      return data;
    }
  }

  @Delete(':fileId')
  async deleteFile(@Param('fileId', ParseIntPipe) fileId: number) {
    return this.fileService.deleteFile(fileId);
  }
}
