import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { BookingDto } from '@modules/booking/dtos/booking.dto';
import { BookingStatusEnum } from '@common/enums/booking-status.enum';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { BarberMapper } from '@modules/barber/mappers/barber.mapper';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { UserEntity } from '@modules/user/entities/user.entity';
import { AttachTimeSlotRequest } from '@modules/booking/requests/attach-time-slot.request';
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
import { MapOptions } from '@common/database/map-options.interface';
import { Collection } from '@common/helpers/collection';

export class BookingMapper {
  static entityToDto(
    entity: BookingEntity,
    mapOptions?: MapOptions,
  ): BookingDto {
    return Collection.from({
      user: UserMapper.entityToDto(entity.user),
      barber: BarberMapper.entityToDto(entity.barber),
      branch: BranchMapper.entityToDto(entity.branch),
      shop: ShopMapper.entityToDto(entity.shop),
      totalAmount: entity.totalAmount,
      totalDuration: entity.services.reduce(
        (acc, service) => service.averageDuration + acc,
        0,
      ),
      paymentDate: entity.paymentDate,
      specialRequests: entity.specialRequests,
      cancellationReason: entity.cancellationReason,
      status: entity.status,
      isConfirmed: entity.isConfirmed,
      bookingDate: entity.bookingDate,
      timeslots: entity.timeSlots.map((timeSlot) => ({
        startTime: timeSlot.startTime,
        endTime: timeSlot.endTime,
        date: timeSlot.date,
      })),
      services: entity.services.map((service) =>
        ServiceMapper.entityToDto(service),
      ),
    }).fold();
  }
  static dtoToEntity(
    dto: BookingDto & { timeslot: AttachTimeSlotRequest },
  ): Partial<BookingEntity> {
    const entity = new BookingEntity();

    entity.user = UserMapper.dtoToEntity(dto.user) as UserEntity;
    entity.barber = BarberMapper.dtoToEntity(
      dto.barber as BarberDto,
    ) as BarberEntity;
    entity.branch = BranchMapper.dtoToEntity(
      dto.branch as BranchDto,
    ) as BranchEntity;
    entity.shop = ShopMapper.dtoToEntity(dto.shop as ShopDto) as ShopEntity;
    entity.totalAmount = dto.totalAmount;
    // NOTE: This is temp until we have actual payments
    entity.status = dto.status ?? BookingStatusEnum.Confirmed;
    entity.paymentDate = dto.paymentDate ?? new Date();
    // NOTE: This is temp until we have actual payments
    entity.specialRequests = dto.specialRequests ?? null;
    entity.cancellationReason = dto.cancellationReason ?? null;
    entity.isConfirmed = dto.isConfirmed ?? false;
    entity.bookingDate =
      dto.bookingDate ??
      new Date(`${dto.timeslot.date} ${dto.timeslot.startTime}`);
    entity.timeSlots =
      (dto.timeslots?.map(TimeslotMapper.dtoToEntity) as TimeSlotEntity[]) ??
      [];
    entity.services =
      (dto.services?.map(ServiceMapper.dtoToEntity) as ServiceEntity[]) ?? [];

    return entity;
  }
}
