import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'isRequiredWith', async: false })
export class IsRequiredWithConstraint implements ValidatorConstraintInterface {
  validate(to: any, args: ValidationArguments): boolean {
    const [relatedPropertyName] = args.constraints;
    const from = (args.object as any)[relatedPropertyName];

    if (from) {
      if (!to) {
        return false;
      }
    }

    return true;
  }

  defaultMessage(args: ValidationArguments): string {
    const [relatedPropertyName] = args.constraints;
    return `${args.property} must be equal to or after ${relatedPropertyName}`;
  }
}

export function IsRequiredWith(
  property: string,
  validationOptions?: ValidationOptions,
) {
  return function (object: any, propertyName: string): void {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [property],
      validator: IsRequiredWithConstraint,
    });
  };
}
