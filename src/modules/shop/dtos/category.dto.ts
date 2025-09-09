import { UUID } from '@common/types/uuid.type';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

export class CategoryDto {
  @ApiProperty({
    description: 'Unique identifier for the category',
    format: 'uuid',
    example: '8a3fa390-9b1c-4c5f-b40e-86f283c2d6c1',
  })
  @Expose()
  id: UUID;

  @ApiProperty({
    description: 'Name of the category',
    example: 'Electronics',
  })
  @Expose()
  name: string;

  @ApiProperty({
    description: 'Description of the category',
    example: 'Electronic devices and accessories',
    nullable: true,
  })
  @Expose()
  description: string;

  @ApiProperty({
    description: 'Whether the category is active',
    example: true,
  })
  @Expose()
  isActive: boolean;

  @ApiProperty({
    description: 'Created date of the category (for internal purposes)',
    type: String,
    format: 'date-time',
    example: '2023-01-15T08:30:00Z',
  })
  @Exclude()
  createdAt: Date;

  @ApiProperty({
    description: 'Last update timestamp of the category (for internal purposes)',
    type: String,
    format: 'date-time',
    example: '2023-07-10T14:45:00Z',
  })
  @Exclude()
  updatedAt: Date;

  @ApiProperty({
    description:
      'Deleted date of the category (if applicable, for internal purposes)',
    type: String,
    format: 'date-time',
    nullable: true,
    example: '2023-06-01T10:15:00Z',
  })
  @Exclude()
  deletedAt: Date;
}