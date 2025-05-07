import { FailedPaymentErrorCodeEnum } from '@modules/payment/enums/failed-payment-error-code.enum';
import { PaymentMethodEnum } from '@modules/payment/enums/payment-method.enum';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';

export class HandleFailedPaymentRequest {
  @IsNotEmpty()
  @IsString()
  @IsEnum(FailedPaymentErrorCodeEnum)
  errorCode: FailedPaymentErrorCodeEnum;

  @IsNotEmpty()
  @IsString()
  invoiceId: string;

  @IsNotEmpty()
  @IsNumber()
  @IsEnum(PaymentMethodEnum)
  paymentMethodId: PaymentMethodEnum;

  @IsString()
  @IsOptional()
  @Length(4, 4)
  lastFour: string;
}
