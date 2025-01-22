import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { UUID } from '@common/types/uuid.type';

export class BranchDto {
  id: UUID;
  latitude: string;
  longitude: string;
  countryCode: string;
  phoneNumber: string;
  thumbnailUrl: string;
  street: string;
  city: string;
  buildingNumber?: number;
  postalCode?: string;
  shop: ShopDto;
  workingHours: WorkingHourDto[];
  services: ServiceDto[];
}
