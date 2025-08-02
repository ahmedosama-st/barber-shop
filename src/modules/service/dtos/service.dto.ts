import { UUID } from '@common/types/uuid.type';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';
import { isString } from 'lodash';

export class ServiceDto {
  @ApiProperty({
    description: 'Unique identifier for the service',
    format: 'uuid',
  })
  @Expose()
  id: UUID;

  @ApiProperty({ description: 'Name of the service' })
  @Expose()
  name: string;

  @ApiProperty({ description: 'Description of the service' })
  @Expose()
  description?: string;

  @ApiProperty({ description: 'Price of the service' })
  @Expose()
  @Transform(({ value }) => (isString(value) ? parseInt(value) : value))
  price: number;

  @ApiProperty({ description: 'Average duration of the service in minutes' })
  @Expose()
  averageDuration: number;
}
