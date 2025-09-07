import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint()
export class IsValidSaudiCRConstraint
  implements ValidatorConstraintInterface
{
  validate(value: any): boolean | Promise<boolean> {
    if (!value || typeof value !== 'string') {
      return false;
    }

    // Remove any spaces or special characters
    const cleanValue = value.replace(/\s+/g, '');

    // Saudi Commercial Registration number must be exactly 10 digits
    const SAUDI_CR_REGEX = /^\d{10}$/;

    return SAUDI_CR_REGEX.test(cleanValue);
  }

  defaultMessage?(validationArguments?: ValidationArguments): string {
    return `The commercial registration number (${validationArguments.value}) must be a valid Saudi commercial registration number (10 digits).`;
  }
}

export function IsValidSaudiCR(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'IsValidSaudiCR',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: IsValidSaudiCRConstraint,
    });
  };
}