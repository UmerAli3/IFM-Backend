import {
  Injectable,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { AxiosResponse } from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { DbService } from '../db/db.service';
import { PaymentStatus, PayoutStatus } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { SimPaisaPaymentStatus } from 'src/constants/simpaisa';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class PaymentService {
  private readonly commissionRate: number;
  private readonly _merchantId: string;
  private readonly _baseUrl: string;
  private readonly _redirectUrl: string;
  private readonly _securityKey: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly dbService: DbService,
    private readonly configService: ConfigService,
  ) {
    this.commissionRate = this.configService.get<number>(
      'VENDOR_PAYOUT_COMMISSION',
      5,
    );
    this._merchantId = this.configService.get<string>('MERCHANT_ID');
    this._baseUrl = this.configService.get<string>('SIMPAISA_BASE_URL');
    this._redirectUrl = this.configService.get<string>('SIMPAISA_REDIRECT_URL');
    this._securityKey = this.configService.get<string>('SIMPAISA_SECURITY_KEY');
  }

  async generateHostedPageLink(
    orderId: number,
  ): Promise<{ paymentLink: string }> {
    const order = await this.dbService.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        total: true,
        paymentMethod: true,
        paymentStatus: true,
      },
    });

    if (!order) {
      throw new BadRequestException('Order not found');
    }
    if (order.paymentMethod !== 'ONLINE') {
      throw new BadRequestException('Payment method must be ONLINE');
    }
    if (order.paymentStatus === PaymentStatus.SUCCESS) {
      throw new BadRequestException('Order already paid');
    }

    const paymentOrderId = uuidv4();
    const queryParams = new URLSearchParams({
      merchantId: this._merchantId,
      key: this._securityKey,
      orderId: paymentOrderId,
      amount: '1',
      // amount: order.total.toString(),
      redirectUrl: `${this._redirectUrl}`,
    });

    await this.dbService.order.update({
      where: { id: orderId },
      data: { paymentOrderId, paymentStatus: PaymentStatus.PENDING },
    });

    return {
      paymentLink: `${this._baseUrl}/checkout?${queryParams.toString()}`,
    };
  }

  async inquirePaymentStatus(paymentOrderId: string): Promise<any> {
    const inquireUrl = `${this._baseUrl}/inquire`;
    const requestBody = {
      merchantId: this._merchantId,
      orderId: paymentOrderId,
    };

    try {
      const response: AxiosResponse = await lastValueFrom(
        this.httpService.post(inquireUrl, requestBody, {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        }),
      );
      return response.data;
    } catch (error) {
      console.error('Payment inquiry failed:', error?.response?.data || error);
      throw new InternalServerErrorException(
        'Failed to inquire payment status',
      );
    }
  }

  async calculateAndStoreVendorPayouts(orderId: number): Promise<void> {
    const order = await this.dbService.order.findUnique({
      where: { id: orderId },
      include: {
        orderProducts: {
          include: {
            product: {
              select: {
                vendorId: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      throw new BadRequestException('Order not found');
    }

    const commissionRate = this.commissionRate;
    const vendorAmounts: { [key: number]: number } = {};

    for (const orderProduct of order.orderProducts) {
      const vendorId = orderProduct.product.vendorId;

      const productTotal =
        orderProduct.price * orderProduct.quantity - orderProduct.discount;
      const finalTotal = Math.max(productTotal, 0);

      const vendorAmount = finalTotal * (1 - commissionRate / 100);

      vendorAmounts[vendorId] = (vendorAmounts[vendorId] || 0) + vendorAmount;
    }

    const payoutData = Object.entries(vendorAmounts).map(
      ([vendorId, amount]) => ({
        orderId,
        vendorId: parseInt(vendorId),
        amount,
        status: 'PENDING' as PayoutStatus,
      }),
    );

    await this.dbService.vendorPayout.createMany({
      data: payoutData,
    });
  }

  async handlePaymentCallback(
    paymentOrderId: string,
  ): Promise<{ message: string; status: string }> {
    const existingOrder = await this.dbService.order.findFirst({
      where: { paymentOrderId },
    });

    if (!existingOrder) {
      throw new NotFoundException('Order not found');
    }

    if (existingOrder.paymentStatus === 'SUCCESS') {
      throw new BadRequestException('Order already paid');
    }

    const paymentStatus = await this.inquirePaymentStatus(paymentOrderId);

    if (paymentStatus.status === SimPaisaPaymentStatus.FAILURE) {
      throw new InternalServerErrorException(
        paymentStatus.message,
        paymentStatus.status,
      );
    }
    const status =
      paymentStatus.status === SimPaisaPaymentStatus.SUCCESS
        ? 'SUCCESS'
        : 'FAILED';

    try {
      await this.dbService.$transaction(async (prisma) => {
        await prisma.order.update({
          where: { id: existingOrder.id },
          data: {
            paymentStatus: status,
            status: status === 'SUCCESS' ? 'CONFIRMED' : 'PENDING',
          },
        });
      });

      if (status === 'SUCCESS') {
        await this.calculateAndStoreVendorPayouts(existingOrder.id);
      }
      return {
        message: status === 'SUCCESS' ? 'Payment successful' : 'Payment failed',
        status,
      };
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
}
