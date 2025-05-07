import { UUID } from '@common/types/uuid.type';
import { FailedPaymentErrorCodeEnum } from '@modules/payment/enums/failed-payment-error-code.enum';
import { PaymentMethodEnum } from '@modules/payment/enums/payment-method.enum';

export class FailedPaymentDto {
  id: UUID;
  userId: UUID;
  errorCode: FailedPaymentErrorCodeEnum;
  invoiceId: string;
  paymentMethodId: PaymentMethodEnum;
  lastFour: string;
  amount: number;
}
