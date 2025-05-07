import { AuditEntity } from '@modules/payment/entities/audit.entity';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';
import { AuditDto } from '@modules/payment/dtos/audit.dto';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';

export class AuditMapper {
  static toEntity(dto: Partial<AuditDto>): Partial<AuditEntity> {
    const entity = new AuditEntity();
    entity.id = dto.id ?? (v4() as UUID);
    entity.amount = dto.amount;
    entity.booking = dto.bookingId
      ? ({ id: dto.bookingId } as BookingEntity)
      : undefined;
    entity.customer = dto.customerId
      ? ({ id: dto.customerId } as UserEntity)
      : undefined;
    entity.branch = dto.branchId
      ? ({ id: dto.branchId } as BranchEntity)
      : undefined;
    entity.barber = dto.barberId
      ? ({ id: dto.barberId } as BarberEntity)
      : undefined;
    entity.invoiceId = dto.invoiceId;
    entity.lastFour = dto.lastFour;
    entity.paymentMethodId = dto.paymentMethodId;

    return entity;
  }
}
