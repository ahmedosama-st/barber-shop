import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint()
export class IsValidIdentifierConstraint
  implements ValidatorConstraintInterface
{
  validate(value: any): boolean | Promise<boolean> {
    const PHONE_NUMBER_REGEX = /^(\+966)?(5\d{8})$/;
    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return PHONE_NUMBER_REGEX.test(value) || EMAIL_REGEX.test(value);
  }
  defaultMessage?(validationArguments?: ValidationArguments): string {
    return `The value (${validationArguments.value}) must be a valid Saudi phone number or email address.`;
  }
}

export function IsValidIdentifier(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'IsValidIdentifier',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: IsValidIdentifierConstraint,
    });
  };
}
