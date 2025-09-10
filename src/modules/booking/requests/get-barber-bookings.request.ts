import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import {
  isDateString,
  IsDateString,
  IsEnum,
  IsOptional,
  ValidateIf,
} from 'class-validator';
import { BadRequestException } from '@nestjs/common';
import dayjs from 'dayjs';

export class GetBarberBookingsRequest {
  @IsEnum(BookingStatusEnum)
  @IsOptional()
  status: BookingStatusEnum;

  @IsOptional()
  limit: number;

  @IsOptional()
  offset: number;

  @IsOptional()
  @IsDateString({ strict: true })
  from: Date;

  @ValidateIf((object) => {
    if (object.from && !object.to) {
      throw new BadRequestException({
        message: ['`to` is required when `from` is present'],
        error: 'Bad Request',
        statusCode: 400,
      });
    }

    return (
      isDateString(object.to) && dayjs(object.from).isSameOrAfter(object.to)
    );
  })
  to: Date;
}
