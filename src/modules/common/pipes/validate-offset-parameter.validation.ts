import { ArgumentMetadata, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class ValidateOffsetParameter implements PipeTransform {
  private DEFAULT_VALUE = 0;
  private LOWER_LIMIT = 0;

  transform(value: any, metadata: ArgumentMetadata): number {
    if (isNaN(value) || value <= this.LOWER_LIMIT) {
      return this.DEFAULT_VALUE;
    }

    return parseInt(value);
  }
}
