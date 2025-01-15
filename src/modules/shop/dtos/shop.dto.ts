import { UUID } from '@common/types/uuid.type';
import { BranchDto } from '@modules/branch/dtos/branch.dto';

export class ShopDto {
  id: UUID;

  name: string;

  rate: number;

  category: string;

  description: string;

  countryCode: string;

  phoneNumber: string;

  branches: BranchDto[];
}
