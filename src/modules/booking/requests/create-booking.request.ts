import { UUID } from '@common/types/uuid.type';
import {
  ArrayNotEmpty,
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Exclude, Type } from 'class-transformer';
import { AttachTimeSlotRequest } from '@modules/booking/requests/attach-time-slot.request';
import { OmitType } from '@nestjs/swagger';
import { BookingDto } from '@modules/booking/dtos/booking.dto';
import { IntersectionType } from '@nestjs/mapped-types';

class CreateBookingProp extends OmitType(BookingDto, [
  'specialRequests',
  'cancellationReason',
  'status',
  'isConfirmed',
  'services',
  'timeslots',
]) {}

export class CreateBookingRequest extends IntersectionType(
  CreateBookingProp,
  BookingDto,
) {
  @Exclude()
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
  @ValidateNested({ each: true })
  @Type(() => AttachTimeSlotRequest)
  timeslot: AttachTimeSlotRequest;

  @IsArray()
  @IsNotEmpty()
  @ArrayNotEmpty()
  @IsUUID('4', { each: true })
  serviceIds: UUID[];

  @IsNotEmpty()
  @IsNumber()
  totalAmount: number;
}
