import { Injectable } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { DbService } from '../db/db.service';
import { CustomerAuthUser } from '../decorators/user.decorator';
import {
  DeliveryMethod,
  OrderStatus,
  PaymentMethod,
  Prisma,
} from '@prisma/client';

@Injectable()
export class OrdersService {
  private _ordersSelectQuery: Prisma.OrderSelect = {
    id: true,
    name: true,
    phone: true,
    email: true,
    address: true,
    city: true,
    nearestLandmark: true,
    couponCode: true,
    paymentMethod: true,
    deliveryMethod: true,
    total: true,
    discount: true,
    shippingFee: true,
    status: true,
    createdAt: true,
    updatedAt: true,
    customer: {
      select: {
        id: true,
        displayName: true,
      },
    },
    orderProducts: {
      select: {
        id: true,
        name: true,
        price: true,
        discount: true,
        quantity: true,
        isPriceIncTax: true,
      },
    },
  };

  constructor(private dbService: DbService) {}

  async create(body: CreateOrderDto, customer: CustomerAuthUser) {
    const products = await this.dbService.product.findMany({
      where: {
        id: {
          in: body.productIds.map((x) => x.id),
        },
      },
    });

    const order = await this.dbService.order.create({
      data: {
        customerId: customer.id,
        name: customer.displayName,
        phone: customer.phone,
        email: customer.email,
        address: body.address,
        city: body.city,
        nearestLandmark: body.nearestLandmark,
        couponCode: body.couponCode,
        paymentMethod: body.paymentMethod,
        deliveryMethod: body.deliveryMethod,
        total: body.productIds.reduce(
          (acc, x) =>
            acc + products.find((p) => p.id === x.id).price * x.quantity,
          0,
        ),
        discount: body.productIds.reduce(
          (acc, x) =>
            acc + products.find((p) => p.id === x.id).discount * x.quantity,
          0,
        ),
        shippingFee: 0,
        orderProducts: {
          createMany: {
            data: body.productIds
              .map((x) => ({
                ...products.find((p) => p.id === x.id),
                ...x,
              }))
              .map((x) => ({
                productId: x.id,
                name: x.name,
                price: x.price,
                discount: x.discount,
                quantity: x.quantity,
                isPriceIncTax: x.isPriceIncTax,
              })),
          },
        },
      },
      select: this._ordersSelectQuery,
    });

    return order;
  }

  async findAll(
    page: number,
    perPage: number,
    {
      search,
      customerId,
      vendorId,
    }: { search?: string; customerId?: string; vendorId?: number },
  ) {
    const where: Prisma.OrderWhereInput = {
      AND: [
        {
          OR: [
            {
              customerId,
            },
            {
              orderProducts: {
                some: {
                  product: {
                    vendorId,
                  },
                },
              },
            },
          ],
        },
        {
          OR: [
            {
              name: {
                contains: search,
              },
            },
            {
              phone: {
                contains: search,
              },
            },
            {
              email: {
                contains: search,
              },
            },
            {
              address: {
                contains: search,
              },
            },
            {
              city: {
                contains: search,
              },
            },
            {
              nearestLandmark: {
                contains: search,
              },
            },
            {
              couponCode: {
                contains: search,
              },
            },
            {
              paymentMethod: PaymentMethod[search],
            },
            {
              deliveryMethod: DeliveryMethod[search],
            },
            {
              status: OrderStatus[search],
            },
            {
              customer: {
                displayName: {
                  contains: search,
                },
              },
            },
            {
              orderProducts: {
                some: {
                  name: {
                    contains: search,
                  },
                },
              },
            },
          ],
        },
      ],
    };
    return {
      data: await this.dbService.order.findMany({
        take: perPage,
        skip: page < 1 ? 0 : (page - 1) * perPage,
        where,
        select: this._ordersSelectQuery,
      }),
      total: await this.dbService.order.count({
        where,
      }),
      page,
      perPage,
    };
  }

  findOne(id: number) {
    return this.dbService.order.findUnique({
      where: {
        id,
      },
      select: this._ordersSelectQuery,
    });
  }

  update(id: number, body: UpdateOrderDto) {
    return this.dbService.order.update({
      where: {
        id,
      },
      data: body,
      select: this._ordersSelectQuery,
    });
  }

  remove(id: number) {
    return this.dbService.order.delete({
      where: {
        id,
        status: OrderStatus.PENDING,
      },
    });
  }
}
