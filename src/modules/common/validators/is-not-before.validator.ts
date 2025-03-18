import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import * as moment from 'moment';

@ValidatorConstraint({ name: 'isNotBefore', async: false })
export class IsNotBeforeConstraint implements ValidatorConstraintInterface {
  validate(propertyValue: any, args: ValidationArguments): boolean {
    const [relatedPropertyName] = args.constraints;
    const relatedValue = (args.object as any)[relatedPropertyName];

    if (!propertyValue || !relatedValue) {
      return false; // Both dates must exist
    }

    // Check if the given date is equal or after the related date
    return moment(propertyValue).isSameOrAfter(moment(relatedValue));
  }

  defaultMessage(args: ValidationArguments): string {
    const [relatedPropertyName] = args.constraints;
    return `${args.property} must be equal to or after ${relatedPropertyName}`;
  }
}

export function IsNotBefore(
  property: string,
  validationOptions?: ValidationOptions,
) {
  return function (object: any, propertyName: string): void {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [property],
      validator: IsNotBeforeConstraint,
    });
  };
}
