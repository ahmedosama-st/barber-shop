import { UUID } from '@common/types/uuid.type';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';
import { PaymentMethodEnum } from '@modules/payment/enums/payment-method.enum';

export class HandleSuccessfulPaymentRequest {
  @IsNotEmpty()
  @IsUUID(4)
  bookingId: UUID;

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
