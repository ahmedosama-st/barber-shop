import { UUID } from '@common/types/uuid.type';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class HandleSuccessfulPaymentRequest {
  @IsNotEmpty()
  @IsUUID(4)
  bookingId: UUID;

  @IsNotEmpty()
  @IsString()
  invoiceId: string;
}
