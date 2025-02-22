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
  UseGuards,
} from '@nestjs/common';
import { VendorsService } from './vendors.service';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { UpdateVendorDto } from './dto/update-vendor.dto';
import { SuperAdminAuthGuard } from '../guards/super-admin-auth.guard';
import { VendorAuthGuard, VendorJWTPayload } from '../guards/vendor-auth.guard';
import { AuthUser } from '../decorators/user.decorator';
import { ParseNumberArrayPipe } from '../pipes/parse-number-array-pipe';

@Controller('vendors')
export class VendorsController {
  constructor(private readonly vendorsService: VendorsService) {}

  @UseGuards(SuperAdminAuthGuard)
  @Post()
  create(@Body() createVendorDto: CreateVendorDto) {
    return this.vendorsService.create(createVendorDto);
  }

  @Get()
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('perPage', new DefaultValuePipe(10), ParseIntPipe) perPage: number,
    @Query('search', new DefaultValuePipe('')) search: string,
    @Query('vendorIds', new ParseNumberArrayPipe()) vendorIds?: number[],
  ) {
    return this.vendorsService.findAll(page, perPage, { search, vendorIds });
  }

  @UseGuards(VendorAuthGuard)
  @Get('self')
  findSelf(@AuthUser() vendor: VendorJWTPayload) {
    return this.vendorsService.findOne(+vendor.id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.vendorsService.findOne(+id);
  }

  @UseGuards(VendorAuthGuard)
  @Patch('self')
  updateSelf(
    @AuthUser() vendor: VendorJWTPayload,
    @Body() updateVendorDto: UpdateVendorDto,
  ) {
    return this.vendorsService.update(+vendor.id, updateVendorDto);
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
}
