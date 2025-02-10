import { PickType } from '@nestjs/swagger';
import { TimeSlotDto } from '@modules/booking/dtos/time-slot.dto';
import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsUUID,
  Matches,
} from 'class-validator';
import { UUID } from '@common/types/uuid.type';

export class AttachTimeSlotRequest extends PickType(TimeSlotDto, [
  'startTime',
  'endTime',
  'date',
]) {
  @IsNotEmpty()
  @IsArray()
  @IsUUID(4, { each: true })
  timeslotIds: UUID[];

  @IsNotEmpty()
  @Matches(/^[0-9]{2}:[0-9]{2}$/, {
    message: 'startTime must be in HH:mm format',
  })
  startTime: string;

  @IsNotEmpty()
  @Matches(/^[0-9]{2}:[0-9]{2}$/, {
    message: 'startTime must be in HH:mm format',
  })
  endTime: string;

  @IsDateString()
  @IsNotEmpty()
  date: Date;
}
