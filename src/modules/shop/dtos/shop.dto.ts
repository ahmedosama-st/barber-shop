import { UUID } from '@common/types/uuid.type';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Transform, Type } from 'class-transformer';

export class ShopDto {
  @ApiProperty({
    description: 'Unique identifier for the shop',
    format: 'uuid',
    example: '8a3fa390-9b1c-4c5f-b40e-86f283c2d6c1',
  })
  @Expose()
  id: UUID;

  @ApiProperty({
    description: 'Name of the shop',
    example: 'The Fresh Mart',
  })
  @Expose()
  name: string;

  @ApiProperty({
    description: 'Rating of the shop',
    example: 4.5,
    type: Number,
  })
  @Expose()
  @Transform(({ value }) => parseFloat(value))
  rate: number;

  @ApiProperty({
    description: 'Category of the shop',
    example: 'Grocery',
  })
  @Expose()
  category: string;

  @ApiProperty({
    description: 'Detailed description of the shop',
    example:
      'A one-stop grocery store offering fresh produce and everyday items.',
  })
  @Expose()
  description: string;

  @ApiProperty({
    description: 'Company name for registration',
    example: 'ABC Company Ltd',
  })
  @Expose()
  company_name: string;

  @ApiProperty({
    description: 'Commercial registration number',
    example: '1234567890',
  })
  @Expose()
  commercial_registration_number: string;

  @ApiProperty({
    description: 'International Bank Account Number',
    example: 'SA1234567890123456789012',
  })
  @Expose()
  iban: string;

  @ApiProperty({
    description: 'Branches associated with the shop',
    type: [BranchDto],
  })
  @Expose()
  @Type(() => BranchDto)
  branches: Omit<BranchDto, 'shop'>[];

  @ApiProperty({
    description: 'Created date of the shop (for internal purposes)',
    type: String,
    format: 'date-time',
    example: '2023-01-15T08:30:00Z',
  })
  @Exclude()
  createdAt: Date;

  @ApiProperty({
    description:
      'Deleted date of the shop (if applicable, for internal purposes)',
    type: String,
    format: 'date-time',
    nullable: true,
    example: '2023-06-01T10:15:00Z',
  })
  @Exclude()
  deletedAt: Date;

  @ApiProperty({
    description: 'Last update timestamp of the shop (for internal purposes)',
    type: String,
    format: 'date-time',
    example: '2023-07-10T14:45:00Z',
  })
  @Exclude()
  updatedAt: Date;
}
