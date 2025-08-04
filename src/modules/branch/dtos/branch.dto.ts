import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { UUID } from '@common/types/uuid.type';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { Expose, Transform, Type } from 'class-transformer';
import { Collection } from '@common/helpers/collection';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { UserDto } from '@modules/user/dto/user.dto';

export class BranchDto {
  @ApiProperty({
    description: 'Unique identifier for the branch',
    format: 'uuid',
    example: '5e9f8f8f-8b8b-4a3c-8c9f-8e9f8f8f8f8f',
  })
  @Expose()
  id: UUID;

  @ApiProperty({ description: 'Latitude of the branch', example: '30.0444' })
  @Expose()
  @Transform(({ value }) => parseFloat(value))
  latitude: string;

  @ApiProperty({ description: 'Rating of the branch', example: 4.8 })
  @Expose()
  @Transform(({ value }) => parseFloat(value))
  rating: number;

  @Expose()
  qrcode: string;

  @ApiProperty({ description: 'Longitude of the branch', example: '31.2357' })
  @Transform(({ value }) => parseFloat(value))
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

  @Expose()
  @Type(() => UserDto)
  user: Omit<UserDto, 'shop'>;

  @ApiProperty({
    description: 'Thumbnail URL of the branch',
    example: 'https://example.com/branch-thumbnail.jpg',
  })
  @Expose()
  thumbnailUrl: string;

  @ApiProperty({
    description: 'Street address of the branch',
    example: '123 Main St',
  })
  @Expose()
  street: string;

  @ApiProperty({ description: 'City of the branch', example: 'Cairo' })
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

  @ApiProperty({
    description: 'Shop associated with the branch',
    type: ShopDto,
  })
  @Expose()
  @Type(() => ShopDto)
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
    description: 'Barbers available in the branch',
    type: [BarberDto],
  })
  @Expose()
  @Type(() => BarberDto)
  @Transform(({ value }: { value: BarberEntity[] }) =>
    value && value.length
      ? value.map((barber) =>
          Collection.from(barber)
            .take([
              'id',
              'rating',
              'name',
              'user.pictureUrl',
              'user.phoneNumber',
            ])
            .fold(),
        )
      : [],
  )
  barbers: BarberDto[];

  @ApiProperty({
    description: 'Indicates whether the branch is currently open',
    example: true,
  })
  @Expose()
  isOpen: boolean;

  @ApiProperty({
    description:
      'Indicates whether the branch is marked as favorite by the user',
    example: false,
  })
  @Expose()
  isFavorite: boolean;

  @Expose()
  @ApiProperty({
    description: 'Commission percentage for the branch',
    example: 10,
  })
  @Transform(({ value }) => (value ? parseFloat(value) : value))
  commissionPercentage: number;
}
