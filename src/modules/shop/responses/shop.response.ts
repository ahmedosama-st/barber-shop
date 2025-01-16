import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { OmitType } from '@nestjs/swagger';
import { UUID } from '@common/types/uuid.type';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';

export class ShopResponse extends OmitType(ShopDto, [
  'branches',
  'id',
  'countryCode',
  'rate',
  'phoneNumber',
]) {
  id: UUID;
  latitude: string;
  rate: string;
  longitude: string;
  countryCode: string;
  phoneNumber: string;
  thumbnailUrl: string;
  services: ServiceDto[];
  workingHours: WorkingHourDto[];
}
