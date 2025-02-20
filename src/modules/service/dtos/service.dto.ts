import { UUID } from '@common/types/uuid.type';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

export class ServiceDto {
  @ApiProperty({
    description: 'Unique identifier for the service',
    format: 'uuid',
  })
  @Exclude()
  id: UUID;

  @ApiProperty({ description: 'Name of the service' })
  @Expose()
  name: string;

  @ApiProperty({ description: 'Price of the service' })
  @Expose()
  price: number;

  @ApiProperty({ description: 'Average duration of the service in minutes' })
  @Expose()
  averageDuration: number;
}
