import { UUID } from '@common/types/uuid.type';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { ApiProperty } from '@nestjs/swagger';

export class ShopDto {
  @ApiProperty({
    description: 'Unique identifier for the shop',
    format: 'uuid',
  })
  id: UUID;

  @ApiProperty({ description: 'Name of the shop' })
  name: string;

  @ApiProperty({ description: 'Rating of the shop', example: 4.5 })
  rate: number;

  @ApiProperty({ description: 'Category of the shop', example: 'Grocery' })
  category: string;

  @ApiProperty({ description: 'Description of the shop' })
  description: string;

  @ApiProperty({
    description: 'Branches associated with the shop',
    type: [BranchDto],
  })
  branches: Omit<BranchDto, 'shop'>[];
}
