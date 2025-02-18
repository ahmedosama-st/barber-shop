import { Mapper } from '@common/database/contracts/mapper';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { BookingDto } from '@modules/booking/dtos/booking.dto';
import { BookingStatusEnum } from '@common/enums/booking-status.enum';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';
import { TimeslotMapper } from '@modules/booking/mappers/timeslot.mapper';
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { BarberMapper } from '@modules/barber/mappers/barber.mapper';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { Collection } from '@common/helpers/collection';
import { AttachTimeSlotRequest } from '@modules/booking/requests/attach-time-slot.request';

@Injectable()
export class BookingMapper extends Mapper<BookingEntity, BookingDto> {
  constructor(
    private readonly serviceMapper: ServiceMapper,
    private readonly timeslotMapper: TimeslotMapper,
    private readonly userMapper: UserMapper,
    @Inject(forwardRef(() => BarberMapper))
    private readonly barberMapper: BarberMapper,
    private readonly branchMapper: BranchMapper,
    private readonly shopMapper: ShopMapper,
  ) {
    super();
  }

  entityToDto(entity: BookingEntity): BookingDto {
    return {
      user: this.userMapper.entityToDto(entity.user),
      barber: this.barberMapper.entityToDto(entity.barber),
      branch: Collection.from(this.branchMapper.entityToDto(entity.branch))
        .without(['shop', 'services', 'workingHours'])
        .fold(),
      shop: Collection.from(this.shopMapper.entityToDto(entity.shop))
        .without(['branches'])
        .fold(),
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
      services: entity.services.map((service) => ({
        id: service.id,
        name: service.name,
        price: service.price,
        averageDuration: service.averageDuration,
      })),
    };
  }
  dtoToEntity(
    dto: BookingDto & { timeslot: AttachTimeSlotRequest },
  ): Partial<BookingEntity> {
    const entity = new BookingEntity();

    entity.user = this.userMapper.dtoToEntity(dto.user) as UserEntity;
    entity.barber = Collection.from(this.barberMapper.dtoToEntity(dto.barber))
      .without(['bookings', 'workingHours', 'workingHoursExclusions'])
      .fold() as BarberEntity;
    entity.branch = Collection.from(this.branchMapper.dtoToEntity(dto.branch))
      .without(['shop', 'services', 'workingHours'])
      .fold() as BranchEntity;
    entity.shop = Collection.from(this.shopMapper.dtoToEntity(dto.shop))
      .without(['branches'])
      .fold() as ShopEntity;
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
      dto.timeslots?.map(
        this.timeslotMapper.dtoToEntity.bind(this.timeslotMapper),
      ) ?? [];
    entity.services =
      dto.services?.map(
        this.serviceMapper.dtoToEntity.bind(this.serviceMapper),
      ) ?? [];

    return entity;
  }
}
