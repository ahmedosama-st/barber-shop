import { UUID } from '@common/types/uuid.type';
import { PaymentMethodEnum } from '@modules/payment/enums/payment-method.enum';
import { Expose, Transform } from 'class-transformer';

export class AuditDto {
  @Expose()
  id: UUID;
  @Expose()
  amount: number;
  @Expose()
  invoiceId: string;
  @Expose()
  @Transform(({ obj }) => obj.booking.id)
  bookingId: UUID;
  @Expose()
  @Transform(({ obj }) => obj.customer.id)
  customerId: UUID;
  @Expose()
  @Transform(({ obj }) => obj.barber.id)
  barberId: UUID;
  @Expose()
  @Transform(({ obj }) => obj.branch.id)
  branchId: UUID;
  @Expose()
  lastFour: string;
  @Expose()
  paymentMethodId: PaymentMethodEnum;
}
