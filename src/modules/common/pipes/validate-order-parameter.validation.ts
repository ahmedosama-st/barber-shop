import { Injectable, PipeTransform } from '@nestjs/common';
import { OrderEnum } from '@common/enums/order.enum';

@Injectable()
export class ValidateOrderParameter implements PipeTransform {
  private DEFAULT_ORDER = 'ASC';

  transform(value: any): string {
    if (value === OrderEnum.ASC || value === OrderEnum.DESC) {
      return value;
    }

    return this.DEFAULT_ORDER;
  }
}
