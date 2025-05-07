import { FailedPaymentEntity } from '@modules/payment/entities/failed-payment.entity';
import { FailedPaymentDto } from '@modules/payment/dtos/failed-payment.dto';
import { UserEntity } from '@modules/user/entities/user.entity';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';

export class FailedPaymentMapper {
  static toEntity(
    dto: Partial<FailedPaymentDto>,
  ): Partial<FailedPaymentEntity> {
    const entity = new FailedPaymentEntity();
    entity.id = dto.id ? dto.id : (v4() as UUID);
    entity.user = dto.userId ? ({ id: dto.userId } as UserEntity) : undefined;
    entity.errorCode = dto.errorCode;
    entity.invoiceId = dto.invoiceId;
    entity.paymentMethodId = dto.paymentMethodId;
    entity.lastFour = dto.lastFour;

    return entity;
  }
}
