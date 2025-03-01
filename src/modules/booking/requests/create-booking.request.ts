import { UUID } from '@common/types/uuid.type';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Exclude, Type } from 'class-transformer';
import { AttachTimeSlotRequest } from '@modules/booking/requests/attach-time-slot.request';
import { IsValidTimeRange } from '@common/validators/is-valid-time-range.validator';

export class CreateBookingRequest {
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
  @IsValidTimeRange()
  timeslot: AttachTimeSlotRequest;

  @IsArray()
  @IsNotEmpty()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  serviceIds: UUID[];

  @IsNotEmpty()
  @IsNumber()
  totalAmount: number;
}
