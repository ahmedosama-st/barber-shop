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
import { ApiProperty } from '@nestjs/swagger';

export class HandleFailedPaymentRequest {
  @ApiProperty({
    description: 'Error code indicating the reason for payment failure',
    enum: FailedPaymentErrorCodeEnum,
    example: 'INSUFFICIENT_FUNDS',
  })
  @IsNotEmpty()
  @IsString()
  @IsEnum(FailedPaymentErrorCodeEnum)
  errorCode: FailedPaymentErrorCodeEnum;

  @ApiProperty({
    description: 'Unique identifier for the payment invoice',
    example: 'INV-2024-001234',
  })
  @IsNotEmpty()
  @IsString()
  invoiceId: string;

  @ApiProperty({
    description: 'Payment method used for the transaction',
    enum: PaymentMethodEnum,
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  @IsEnum(PaymentMethodEnum)
  paymentMethodId: PaymentMethodEnum;

  @ApiProperty({
    description: 'Last four digits of the payment method (e.g., card)',
    required: false,
    minLength: 4,
    maxLength: 4,
    example: '1234',
  })
  @IsString()
  @IsOptional()
  @Length(4, 4)
  lastFour: string;
}
