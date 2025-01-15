import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { ShopDto } from '../dtos/shop.dto';

class ShopCreatedProp extends PickType(ShopDto, [
  'name',
  'rate',
  'category',
  'description',
  'branches',
  'countryCode',
  'phoneNumber',
]) {}
export class ShopCreatedResponse extends IntersectionType(
  ShopCreatedProp,
  ShopDto,
) {}
