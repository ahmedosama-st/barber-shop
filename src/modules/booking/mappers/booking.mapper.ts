import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { BookingDto } from '@modules/booking/dtos/booking.dto';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { BarberMapper } from '@modules/barber/mappers/barber.mapper';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { UserEntity } from '@modules/user/entities/user.entity';
import { TimeslotMapper } from '@modules/booking/mappers/timeslot.mapper';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';

export class BookingMapper {
  static toEntity(dto: Partial<BookingDto>): Partial<BookingEntity> {
    const entity = new BookingEntity();

    entity.id = dto.id ? dto.id : (v4() as UUID);
    entity.user = dto.user
      ? (UserMapper.toEntity(dto.user) as UserEntity)
      : undefined;
    entity.barber = dto.barber
      ? (BarberMapper.toEntity(dto.barber as BarberDto) as BarberEntity)
      : undefined;
    entity.branch = dto.branch
      ? (BranchMapper.toEntity(dto.branch as BranchDto) as BranchEntity)
      : undefined;
    entity.shop = dto.shop
      ? (ShopMapper.toEntity(dto.shop as ShopDto) as ShopEntity)
      : undefined;
    entity.totalAmount = dto.totalAmount;
    // NOTE: This is temp until we have actual payments
    entity.status = dto.status ?? BookingStatusEnum.Confirmed;
    entity.paymentDate = dto.paymentDate ?? new Date();
    // NOTE: This is temp until we have actual payments
    entity.specialRequests = dto.specialRequests;
    entity.cancellationReason = dto.cancellationReason;
    entity.isConfirmed = dto.isConfirmed;

    entity.bookingDate =
      dto.bookingDate ??
      new Date(
        new Date(dto.timeSlots[0].date).setHours(
          Number(dto.timeSlots[0].startTime.split(':')[0]),
          Number(dto.timeSlots[0].startTime.split(':')[1]),
          Number(dto.timeSlots[0].startTime.split(':')[2]),
        ),
      );
    entity.timeSlots =
      (dto.timeSlots?.map(TimeslotMapper.toEntity) as TimeSlotEntity[]) ??
      undefined;
    entity.services =
      (dto.services?.map(ServiceMapper.toEntity) as ServiceEntity[]) ??
      undefined;

    return entity;
  }
}
