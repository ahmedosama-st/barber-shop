import { IntersectionType } from '@nestjs/mapped-types';
import { OmitType } from '@nestjs/swagger';
import { BookingDto } from '@modules/booking/dtos/booking.dto';
import { UUID } from '@common/types/uuid.type';
import { IsArray, IsNotEmpty, IsUUID } from 'class-validator';
import { TimeSlotDto } from '@modules/booking/dtos/time-slot.dto';
import { ServiceDto } from '@modules/service/dtos/service.dto';

class CreateBookingProp extends OmitType(BookingDto, [
  'isConfirmed',
  'status',
  'paymentDate',
  'totalDuration',
  'totalAmount',
]) {}

export class CreateBookingRequest extends IntersectionType(
  CreateBookingProp,
  BookingDto,
) {
  @IsNotEmpty()
  @IsUUID()
  userId: UUID;

  @IsNotEmpty()
  @IsUUID()
  barberId: UUID;

  @IsNotEmpty()
  @IsUUID()
  branchId: UUID;

  @IsNotEmpty()
  @IsUUID()
  shopId: UUID;

  @IsNotEmpty()
  @IsArray()
  timeslots: Pick<TimeSlotDto, 'startTime' | 'endTime'>[];

  services: Pick<ServiceDto, 'name' | 'price' | 'averageDuration'>[];
}
