import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { AttachTimeSlotRequest } from '@modules/booking/requests/attach-time-slot.request';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

// Extend dayjs with needed plugins
dayjs.extend(customParseFormat);

@ValidatorConstraint()
export class IsValidTimeRangeConstraint
  implements ValidatorConstraintInterface
{
  validate(timeslot: AttachTimeSlotRequest): boolean | Promise<boolean> {
    const start = dayjs(timeslot.startTime, 'HH:mm', true);
    const end = dayjs(timeslot.endTime, 'HH:mm', true);
    const date = dayjs(timeslot.date, 'YYYY-MM-DD', true);

    if (!date.isValid()) {
      return false;
    }

    if (date.isBefore(dayjs(), 'day')) {
      return false;
    }

    return start.isBefore(end);
  }
  defaultMessage?(): string {
    return 'Invalid time range';
  }
}

export function IsValidTimeRange(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'IsValidTimeRange',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: IsValidTimeRangeConstraint,
    });
  };
}
