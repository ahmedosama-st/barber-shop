import { ArgumentMetadata, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class ValidateLimitParameter implements PipeTransform {
  private DEFAULT_VALUE = 10;
  private LOWER_LIMIT = 0;
  private UPPER_LIMIT = 50;

  transform(value: any, metadata: ArgumentMetadata): number {
    if (isNaN(value) || value <= this.LOWER_LIMIT) {
      return this.DEFAULT_VALUE;
    }

    if (value > this.UPPER_LIMIT) {
      return this.UPPER_LIMIT;
    }

    return parseInt(value);
  }
}
