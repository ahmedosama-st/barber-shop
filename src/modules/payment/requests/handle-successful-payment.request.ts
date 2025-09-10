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
import { ApiProperty } from '@nestjs/swagger';

export class HandleSuccessfulPaymentRequest {
  @ApiProperty({
    description: 'ID of the booking that was paid for',
    format: 'uuid',
    example: '8a3fa390-9b1c-4c5f-b40e-86f283c2d6c1',
  })
  @IsNotEmpty()
  @IsUUID(4)
  bookingId: UUID;

  @ApiProperty({
    description: 'Unique identifier for the payment invoice',
    example: 'INV-2024-001234',
  })
  @IsNotEmpty()
  @IsString()
  invoiceId: string;

  @ApiProperty({
    description: 'Payment method used for the successful transaction',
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
