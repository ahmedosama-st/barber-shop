import { UUID } from '@common/types/uuid.type';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { BranchDto } from '@modules/branch/dtos/branch.dto';

export class ShopDto {
  id: UUID;

  name: string;

  pictureUrl?: string;

  rate: number;

  category: string;

  description: string;

  services: ServiceDto[];

  mobileNumber?: string;

  branches: BranchDto[];
}
