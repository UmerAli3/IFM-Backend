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
  UseInterceptors
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { FilesService } from "./files.service";

@Controller('files')
export class FilesController {
  constructor(private fileService: FilesService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file')) // UploadOptions -> removed from here
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return this.fileService.uploadFile(file);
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
