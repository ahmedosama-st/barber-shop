import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { UUID } from '@common/types/uuid.type';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BarberDto } from '@modules/barber/dtos/barber.dto';

export class BranchDto {
  @ApiProperty({
    description: 'Unique identifier for the branch',
    format: 'uuid',
  })
  id: UUID;

  @ApiProperty({ description: 'Latitude of the branch', example: '30.0444' })
  latitude: string;

  @ApiProperty({ description: 'Longitude of the branch', example: '31.2357' })
  longitude: string;

  @ApiProperty({ description: 'Country code of the branch', example: 'EG' })
  countryCode: string;

  @ApiProperty({
    description: 'Phone number of the branch',
    example: '+201234567890',
  })
  phoneNumber: string;

  @ApiProperty({ description: 'Thumbnail URL of the branch' })
  thumbnailUrl: string;

  @ApiProperty({ description: 'Street address of the branch' })
  street: string;

  @ApiProperty({ description: 'City of the branch' })
  city: string;

  @ApiPropertyOptional({
    description: 'Building number of the branch',
    example: 123,
  })
  buildingNumber?: number;

  @ApiPropertyOptional({
    description: 'Postal code of the branch',
    example: '11511',
  })
  postalCode?: string;

  shop: Omit<ShopDto, 'branches'>;

  @ApiProperty({
    description: 'Working hours of the branch',
    type: [WorkingHourDto],
  })
  workingHours: WorkingHourDto[];

  @ApiProperty({
    description: 'Services provided by the branch',
    type: [ServiceDto],
  })
  services: ServiceDto[];

  @ApiProperty({
    description: 'Services provided by the branch',
    type: [BarberDto],
  })
  barbers: BarberDto[];

  isOpen: boolean;

  isFavorite: boolean;
}
