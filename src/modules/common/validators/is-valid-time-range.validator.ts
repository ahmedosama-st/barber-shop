import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { AttachTimeSlotRequest } from '@modules/booking/requests/attach-time-slot.request';
import * as moment from 'moment';

@ValidatorConstraint()
export class IsValidTimeRangeConstraint
  implements ValidatorConstraintInterface
{
  validate(timeslot: AttachTimeSlotRequest): boolean | Promise<boolean> {
    const start = moment(timeslot.startTime, 'HH:mm');
    const end = moment(timeslot.endTime, 'HH:mm');
    const date = moment(timeslot.date, 'YYYY-MM-DD');

    if (!date.isValid()) {
      return false;
    }

    if (date.isBefore(moment(), 'day')) {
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
