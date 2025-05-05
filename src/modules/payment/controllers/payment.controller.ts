import { Body, Controller, Post } from '@nestjs/common';
import { HandleSuccessfulPaymentRequest } from '@modules/payment/requests/handle-successful-payment.request';
import { PaymentService } from '@modules/payment/services/payment.service';

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('/successful')
  handleSuccess(
    @Body() handleSuccessfulPaymentRequest: HandleSuccessfulPaymentRequest,
  ) {
    return this.paymentService.handleSuccess(handleSuccessfulPaymentRequest);
  }
}
