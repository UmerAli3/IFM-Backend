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
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { VendorAuthGuard, VendorJWTPayload } from '../guards/vendor-auth.guard';
import { AuthUser } from '../decorators/user.decorator';
import { FindAllProductsDto } from './dto/find-products.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @UseGuards(VendorAuthGuard)
  @Post()
  create(
    @Body() createProductDto: CreateProductDto,
    @AuthUser() vendor: VendorJWTPayload,
  ) {
    return this.productsService.create(createProductDto, vendor);
  }

  @Get()
  findAll(@Query() query: FindAllProductsDto) {
    const {
      page,
      perPage,
      search,
      vendorId,
      productIds,
      categoryId,
      sort = 'featured',
    } = query;

    return this.productsService.findAll(page, perPage, {
      search,
      vendorId,
      productIds,
      categoryId,
      sort,
    });
  }

  @UseGuards(VendorAuthGuard)
  @Get('vendors/self')
  findAllVendorProducts(
    @AuthUser() vendor: VendorJWTPayload,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('perPage', new DefaultValuePipe(10), ParseIntPipe) perPage: number,
    @Query('search') search?: string,
  ) {
    return this.productsService.findAll(page, perPage, {
      search,
      vendorId: vendor.id,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(+id);
  }

  @UseGuards(VendorAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(+id, updateProductDto);
  }

  @UseGuards(VendorAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(+id);
  }
}
