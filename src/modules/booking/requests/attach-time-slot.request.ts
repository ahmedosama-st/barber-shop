import { PickType } from '@nestjs/swagger';
import { TimeSlotDto } from '@modules/booking/dtos/time-slot.dto';
import { IsDateString, IsNotEmpty, Matches } from 'class-validator';

export class AttachTimeSlotRequest extends PickType(TimeSlotDto, [
  'startTime',
  'endTime',
  'date',
]) {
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
