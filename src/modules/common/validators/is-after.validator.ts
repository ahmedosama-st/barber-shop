import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import * as moment from 'moment';

// Custom validation logic
@ValidatorConstraint({ name: 'IsAfter', async: false })
export class IsAfterConstraint implements ValidatorConstraintInterface {
  validate(value: any, args: ValidationArguments): boolean {
    const propertyName = args.constraints[0]; // The property name to compare with
    const relatedValue = (args.object as any)[propertyName]; // Get the value of the related property

    if (!value || !relatedValue) {
      return true; // Allow validation to pass if either value is not provided (optional case)
    }

    return moment(value).isAfter(moment(relatedValue)); // Check if the given date is after the related date
  }

  defaultMessage(args: ValidationArguments): string {
    const propertyName = args.constraints[0];
    return `${args.property} should be greater than ${propertyName}.`; // Error message
  }
}

// Decorator function
export function IsAfter(
  property: string,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [property],
      validator: IsAfterConstraint,
    });
  };
}
