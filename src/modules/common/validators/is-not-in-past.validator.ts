import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { Injectable } from '@nestjs/common';
import dayjs from 'dayjs';

@Injectable()
@ValidatorConstraint({ name: 'IsNotInPast', async: false })
export class IsNotInPastConstraint implements ValidatorConstraintInterface {
  validate(dateString: string) {
    // Basic ISO date format check (YYYY-MM-DD or YYYY-MM-DDTHH:mm:ssZ)
    const isoDateRegex =
      /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(.\d+)?(Z|[+-]\d{2}:\d{2})?)?$/;
    if (!isoDateRegex.test(dateString)) {
      return false; // Invalid format
    }

    const inputDate = dayjs(dateString);
    const now = dayjs();

    // If it's a date-only string like "2025-06-06", compare by date only
    if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
      return inputDate.isSameOrAfter(now, 'day');
    }

    // Otherwise, compare exact datetime
    return inputDate.isSameOrAfter(now);
  }

  defaultMessage() {
    return 'Date must be today or in the future';
  }
}

export function IsNotInPast(validationOptions?: ValidationOptions) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsNotInPastConstraint,
    });
  };
}
