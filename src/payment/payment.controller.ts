import { Controller, Get, Query } from '@nestjs/common';
import { PaymentService } from './payment.service';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Get('callback')
  async handleCallback(@Query('paymentOrderId') paymentOrderId: string) {
    return await this.paymentService.handlePaymentCallback(paymentOrderId);
  }
}
