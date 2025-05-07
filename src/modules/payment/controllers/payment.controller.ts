import { Body, Controller, Get, Post } from '@nestjs/common';
import { HandleSuccessfulPaymentRequest } from '@modules/payment/requests/handle-successful-payment.request';
import { PaymentService } from '@modules/payment/services/payment.service';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';
import { HandleFailedPaymentRequest } from '@modules/payment/requests/handle-failed-payment.request';
import { UserId } from '@/decorators/user-id.decorator';
import { UUID } from '@common/types/uuid.type';

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('/successful')
  handleSuccess(
    @Body() handleSuccessfulPaymentRequest: HandleSuccessfulPaymentRequest,
  ) {
    return this.paymentService.handleSuccess(handleSuccessfulPaymentRequest);
  }

  @Post('/failure')
  handleFailure(
    @UserId() userId: UUID,
    @Body() failedPaymentRequest: HandleFailedPaymentRequest,
  ) {
    return this.paymentService.handleFailure(userId, failedPaymentRequest);
  }

  @Get('audits')
  @Roles(RolesEnum.Admin)
  getAudits() {
    return this.paymentService.getAudits();
  }
}
