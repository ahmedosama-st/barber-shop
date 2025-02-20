import { UUID } from '@common/types/uuid.type';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';

export class ShopDto {
  @ApiProperty({
    description: 'Unique identifier for the shop',
    format: 'uuid',
  })
  @Expose()
  id: UUID;

  @ApiProperty({ description: 'Name of the shop' })
  @Expose()
  name: string;

  @ApiProperty({ description: 'Rating of the shop', example: 4.5 })
  @Expose()
  rate: number;

  @ApiProperty({ description: 'Category of the shop', example: 'Grocery' })
  @Expose()
  category: string;

  @ApiProperty({ description: 'Description of the shop' })
  @Expose()
  description: string;

  @ApiProperty({
    description: 'Branches associated with the shop',
    type: [BranchDto],
  })
  @Expose()
  @Type(() => BranchDto)
  branches: Omit<BranchDto, 'shop'>[];

  @ApiProperty({ description: 'Shop created date' })
  @Exclude()
  createdAt: Date;

  @ApiProperty({ description: 'Shop deleted date' })
  @Exclude()
  deletedAt: Date;

  @ApiProperty({ description: 'Shop updated date' })
  @Exclude()
  updatedAt: Date;
}
