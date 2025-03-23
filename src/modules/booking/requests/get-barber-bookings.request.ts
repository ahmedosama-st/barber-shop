import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import {
  isDateString,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  Validate,
  ValidateIf,
} from 'class-validator';
import { ValidateLimitParameter } from '@common/pipes/valdiate-limit-parameter.validation';
import { ValidateOffsetParameter } from '@common/pipes/validate-offset-parameter.validation';
import { BadRequestException } from '@nestjs/common';
import dayjs from 'dayjs';

export class GetBarberBookingsRequest {
  @IsEnum(BookingStatusEnum)
  @IsOptional()
  status: BookingStatusEnum;

  @IsNumber()
  @IsOptional()
  @Validate(ValidateLimitParameter)
  limit: number;

  @IsNumber()
  @IsOptional()
  @Validate(ValidateOffsetParameter)
  offset: number;

  @IsOptional()
  @IsDateString()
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
