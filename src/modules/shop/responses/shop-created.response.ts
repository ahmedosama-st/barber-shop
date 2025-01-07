import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { ShopDto } from '../dtos/shop.dto';

class ShopCreatedProp extends PickType(ShopDto, [
  'name',
  'latitude',
  'longitude',
  'pictureUrl',
  'rate',
  'category',
  'description',
  'services',
  'mobileNumber',
  'workingHours',
]) {}
export class ShopCreatedResponse extends IntersectionType(
  ShopCreatedProp,
  ShopDto,
) {}
