import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { BookingDto } from '@modules/booking/dtos/booking.dto';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { BarberMapper } from '@modules/barber/mappers/barber.mapper';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';
import { KSA_TIMEZONE } from '@common/constants';
import dayjs from 'dayjs';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';
import { ServiceEntity } from '@modules/service/entities/service.entity';

export class BookingMapper {
  static toEntity(dto: Partial<BookingDto>): Partial<BookingEntity> {
    const entity = new BookingEntity();

    entity.id = dto.id ? dto.id : (v4() as UUID);
    entity.user = dto.user
      ? (UserMapper.toEntity(dto.user) as UserEntity)
      : null;
    entity.barber = dto.barber
      ? (BarberMapper.toEntity(dto.barber as BarberDto) as BarberEntity)
      : null;
    entity.services =
      (dto.services?.map(ServiceMapper.toEntity) as ServiceEntity[]) ??
      undefined;
    entity.branch = dto.branch
      ? (BranchMapper.toEntity(dto.branch as BranchDto) as BranchEntity)
      : null;
    entity.shop = dto.shop
      ? (ShopMapper.toEntity(dto.shop as ShopDto) as ShopEntity)
      : null;
    entity.totalAmount = dto.totalAmount;
    entity.status = dto.status ?? BookingStatusEnum.Pending;
    entity.paymentDate = dto.paymentDate ?? null;
    entity.specialRequests = dto.specialRequests;
    entity.cancellationReason = dto.cancellationReason;

    entity.startsAt = dayjs(dto.startsAt).tz(KSA_TIMEZONE).toDate();
    entity.endsAt = dayjs(dto.endsAt).tz(KSA_TIMEZONE).toDate();

    // Handle price snapshot if provided
    entity.priceSnapshot = dto.priceSnapshot ?? null;

    return entity;
  }
}
