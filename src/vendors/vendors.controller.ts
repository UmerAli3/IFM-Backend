import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { VendorsService } from './vendors.service';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { UpdateVendorDto } from './dto/update-vendor.dto';
import { SuperAdminAuthGuard } from '../guards/super-admin-auth.guard';
import { VendorAuthGuard, VendorJWTPayload } from '../guards/vendor-auth.guard';
import { AuthUser } from '../decorators/user.decorator';
import { ParseNumberArrayPipe } from '../pipes/parse-number-array-pipe';
import { Status } from '@prisma/client';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('vendors')
export class VendorsController {
  constructor(private readonly vendorsService: VendorsService) {}

  @UseGuards(SuperAdminAuthGuard)
  @Post()
  create(@Body() createVendorDto: CreateVendorDto) {
    return this.vendorsService.create(createVendorDto);
  }

  @UseGuards(SuperAdminAuthGuard)
  @Get('super-admin')
  findAllSuperAdmin(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('perPage', new DefaultValuePipe(10), ParseIntPipe) perPage: number,
    @Query('search', new DefaultValuePipe('')) search: string,
    @Query('vendorIds', new ParseNumberArrayPipe()) vendorIds?: number[],
  ) {
    return this.vendorsService.findAll(page, perPage, {
      search,
      vendorIds,
    });
  }

  @Get()
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('perPage', new DefaultValuePipe(10), ParseIntPipe) perPage: number,
    @Query('search', new DefaultValuePipe('')) search: string,
    @Query('status', new DefaultValuePipe(Status.ACTIVE)) status: Status,
    @Query('vendorIds', new ParseNumberArrayPipe()) vendorIds?: number[],
  ) {
    return this.vendorsService.findAll(page, perPage, {
      search,
      vendorIds,
      status,
    });
  }

  @UseGuards(VendorAuthGuard)
  @Get('self')
  findSelf(@AuthUser() vendor: VendorJWTPayload) {
    return this.vendorsService.findOne(+vendor.id);
  }

  @Get('producer-of-the-week')
  findProducerOfTheWeek() {
    return this.vendorsService.findProducerOfTheWeek();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.vendorsService.findOne(+id);
  }

  @UseGuards(VendorAuthGuard)
  @Patch('self')
  @UseInterceptors(FileInterceptor('storyImage'))
  async updateSelf(
    @UploadedFile() storyImage: Express.Multer.File,
    @AuthUser() vendor: VendorJWTPayload,
    @Body() updateVendorDto: UpdateVendorDto,
  ) {
    return await this.vendorsService.update(
      +vendor.id,
      updateVendorDto,
      storyImage,
    );
  }

  @UseGuards(SuperAdminAuthGuard)
  @Patch(':id/make-producer-of-the-week')
  async makeProducerOfTheWeek(@Param('id') id: string) {
    return this.vendorsService.makeProducerOfTheWeek(Number(id));
  }

  @UseGuards(SuperAdminAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateVendorDto: UpdateVendorDto) {
    return this.vendorsService.update(+id, updateVendorDto);
  }

  @UseGuards(SuperAdminAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.vendorsService.remove(+id);
  }

  @UseGuards(VendorAuthGuard)
  @Post('password')
  changePassword(
    @Body() body: { oldPassword: string; newPassword: string },
    @AuthUser() vendor: VendorJWTPayload,
  ) {
    return this.vendorsService.changePassword(
      vendor.id,
      body.oldPassword,
      body.newPassword,
    );
  }

  @UseGuards(SuperAdminAuthGuard)
  @Post('change-password')
  changeVendorPassword(@Body() body: { id: number; password: string }) {
    // const hashedPassword = bcrypt.hashSync(body.password, 10);
    return this.vendorsService.update(body.id, {
      // password: hashedPassword,
      password: body.password,
    } as any);
  }
}
