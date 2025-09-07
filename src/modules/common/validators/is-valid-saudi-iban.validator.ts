import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint()
export class IsValidSaudiIBANConstraint
  implements ValidatorConstraintInterface
{
  validate(value: any): boolean | Promise<boolean> {
    if (!value || typeof value !== 'string') {
      return false;
    }

    // Remove any spaces and convert to uppercase
    const cleanValue = value.replace(/\s+/g, '').toUpperCase();

    // Saudi IBAN must start with 'SA' and be exactly 24 characters long
    if (!cleanValue.startsWith('SA') || cleanValue.length !== 24) {
      return false;
    }

    // Basic format check: SA followed by 22 digits
    const SAUDI_IBAN_REGEX = /^SA\d{22}$/;
    if (!SAUDI_IBAN_REGEX.test(cleanValue)) {
      return false;
    }

    // IBAN checksum validation using mod-97 algorithm
    return this.validateIBANChecksum(cleanValue);
  }

  private validateIBANChecksum(iban: string): boolean {
    // Move the first 4 characters to the end
    const rearranged = iban.slice(4) + iban.slice(0, 4);
    
    // Replace letters with numbers (A=10, B=11, ..., Z=35)
    let numericString = '';
    for (const char of rearranged) {
      if (char >= 'A' && char <= 'Z') {
        numericString += (char.charCodeAt(0) - 'A'.charCodeAt(0) + 10).toString();
      } else {
        numericString += char;
      }
    }
    
    // Calculate mod 97
    return this.mod97(numericString) === 1;
  }

  private mod97(numericString: string): number {
    let remainder = 0;
    for (let i = 0; i < numericString.length; i++) {
      remainder = (remainder * 10 + parseInt(numericString[i])) % 97;
    }
    return remainder;
  }

  defaultMessage?(validationArguments?: ValidationArguments): string {
    return `The IBAN (${validationArguments.value}) must be a valid Saudi IBAN (starts with SA and 24 characters total).`;
  }
}

export function IsValidSaudiIBAN(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'IsValidSaudiIBAN',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: IsValidSaudiIBANConstraint,
    });
  };
}