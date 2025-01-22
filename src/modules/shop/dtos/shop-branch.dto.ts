import { UUID } from '@common/types/uuid.type';

export class ShopBranchDto {
  id: UUID;
  name: string;
  rate: string;
  category: string;
  description: string;
  shopId: UUID;
  latitude: string;
  longitude: string;
  countryCode: string;
  phoneNumber: string;
  thumbnailUrl: string;
  street: string;
  city: string;
  buildingNumber: number;
  postalCode: string;
}
