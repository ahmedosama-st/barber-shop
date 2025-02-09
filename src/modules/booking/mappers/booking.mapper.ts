import { Mapper } from '@common/database/contracts/mapper';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { BookingDto } from '@modules/booking/dtos/booking.dto';

export class BookingMapper extends Mapper<BookingEntity, BookingDto> {
  entityToDto(entity: BookingEntity): BookingDto {
    return {
      userId: entity.user.id,
      barberId: entity.barber.id,
      branchId: entity.branch.id,
      shopId: entity.shop.id,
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
      timeslots: entity.timeSlots.map((timeSlot) => ({
        startTime: timeSlot.startTime,
        endTime: timeSlot.endTime,
      })),
      services: entity.services.map((service) => ({
        name: service.name,
        price: service.price,
        averageDuration: service.averageDuration,
      })),
    };
  }
  dtoToEntity(dto: BookingDto): Partial<BookingEntity> {
    throw new Error('Method not implemented');
  }
}
