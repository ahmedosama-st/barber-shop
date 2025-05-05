import { UUID } from '@common/types/uuid.type';

export class AuditDto {
  id: UUID;
  amount: number;
  invoiceId: string;
  bookingId: string;
  customerId: string;
  barberId: string;
  branchId: string;
}
