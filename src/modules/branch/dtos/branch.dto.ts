import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { UUID } from '@common/types/uuid.type';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { Expose, Transform, Type } from 'class-transformer';
import { Collection } from '@common/helpers/collection';

export class BranchDto {
  @ApiProperty({
    description: 'Unique identifier for the branch',
    format: 'uuid',
  })
  @Expose()
  id: UUID;

  @ApiProperty({ description: 'Latitude of the branch', example: '30.0444' })
  @Expose()
  latitude: string;

  @ApiProperty({ description: 'Longitude of the branch', example: '31.2357' })
  @Expose()
  longitude: string;

  @ApiProperty({ description: 'Country code of the branch', example: 'EG' })
  @Expose()
  countryCode: string;

  @ApiProperty({
    description: 'Phone number of the branch',
    example: '+201234567890',
  })
  @Expose()
  phoneNumber: string;

  @ApiProperty({ description: 'Thumbnail URL of the branch' })
  @Expose()
  thumbnailUrl: string;

  @ApiProperty({ description: 'Street address of the branch' })
  @Expose()
  street: string;

  @ApiProperty({ description: 'City of the branch' })
  @Expose()
  city: string;

  @ApiPropertyOptional({
    description: 'Building number of the branch',
    example: 123,
  })
  @Expose()
  buildingNumber?: number;

  @ApiPropertyOptional({
    description: 'Postal code of the branch',
    example: '11511',
  })
  @Expose()
  postalCode?: string;

  @Expose()
  @Transform(({ value }) =>
    value ? Collection.from(value).without(['branches']).fold() : value,
  )
  shop: Omit<ShopDto, 'branches'>;

  @ApiProperty({
    description: 'Working hours of the branch',
    type: [WorkingHourDto],
  })
  @Expose()
  @Type(() => WorkingHourDto)
  workingHours: WorkingHourDto[];

  @ApiProperty({
    description: 'Services provided by the branch',
    type: [ServiceDto],
  })
  @Expose()
  @Type(() => ServiceDto)
  services: ServiceDto[];

  @ApiProperty({
    description: 'Services provided by the branch',
    type: [BarberDto],
  })
  @Expose()
  @Type(() => BarberDto)
  barbers: BarberDto[];

  @Expose()
  isOpen: boolean;

  @Expose()
  isFavorite: boolean;
}
