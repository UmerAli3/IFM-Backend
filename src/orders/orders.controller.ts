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
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { AuthUser, CustomerAuthUser } from '../decorators/user.decorator';
import { VendorAuthGuard, VendorJWTPayload } from '../guards/vendor-auth.guard';
import { UserAuthGuard, UserJWTPayload } from '../guards/user-auth.guard';
import { Role } from '../constants/role';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @UseGuards(UserAuthGuard)
  @Post()
  create(
    @Body() createOrderDto: CreateOrderDto,
    @AuthUser() customerOrVendor: UserJWTPayload,
  ) {
    return this.ordersService.create(createOrderDto, customerOrVendor);
  }

  @UseGuards(UserAuthGuard)
  @Get()
  findAllOrders(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('perPage', new DefaultValuePipe(10), ParseIntPipe) perPage: number,
    @Query('search', new DefaultValuePipe('')) search: string,
    @AuthUser() user: UserJWTPayload & (VendorJWTPayload | CustomerAuthUser),
  ) {
    switch (user.roles) {
      case Role.SUPER_ADMIN:
        return this.ordersService.findAll(page, perPage, { search });
      case Role.CUSTOMER:
        return this.ordersService.findAll(page, perPage, {
          search,
          customerId: (user as CustomerAuthUser).id,
        });
      case Role.VENDOR:
        return this.ordersService.findAll(page, perPage, {
          search,
          vendorId: (user as VendorJWTPayload).id,
        });
    }
  }

  @UseGuards(UserAuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(+id);
  }

  @UseGuards(UserAuthGuard)
  @Get(':id/pay') // Insert this
  async initiatePayment(@Param('id') id: string) {
    return await this.ordersService.initiatePayment(parseInt(id));
  }

  @UseGuards(VendorAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto) {
    return this.ordersService.update(+id, updateOrderDto);
  }

  @UseGuards(VendorAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.ordersService.remove(+id);
  }
}
