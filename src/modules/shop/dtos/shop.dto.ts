import { UUID } from '@common/types/uuid.type';
import { ServiceDto } from '@modules/service/dtos/service.dto';

export class ShopDto {
  id: UUID;

  name: string;

  latitude: string;

  longitude: string;

  pictureUrl?: string;

  rate: number;

  category: string;

  description: string;

  services: ServiceDto[];

  mobileNumber?: string;

  workingHours?: string;
}
