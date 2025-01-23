import { UUID } from '@common/types/uuid.type';
import { ApiProperty } from '@nestjs/swagger';

export class ServiceDto {
  @ApiProperty({
    description: 'Unique identifier for the service',
    format: 'uuid',
  })
  id: UUID;

  @ApiProperty({ description: 'Name of the service' })
  name: string;

  @ApiProperty({ description: 'Price of the service' })
  price: number;

  @ApiProperty({ description: 'Average duration of the service in minutes' })
  averageDuration: number;
}
