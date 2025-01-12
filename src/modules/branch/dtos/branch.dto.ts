import { ShopDto } from '@modules/shop/dtos/shop.dto';

export class BranchDto {
  startTime: string;
  endTime: string;
  latitude: string;
  longitude: string;
  shop: ShopDto;
}
