import { ApiProperty } from '@nestjs/swagger';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { Expose, Type } from 'class-transformer';
import { UUID } from '@common/types/uuid.type';

export class BarberSpecializationDto {
  @ApiProperty({
    description: 'Unique identifier for the barber specialization',
    format: 'uuid',
    example: '4ae3b8d4-5c23-4fcd-844d-833d031ae33c',
  })
  @Expose()
  id: UUID;

  @ApiProperty({
    description:
      'The years of experience the barber has in this specialization',
    example: 5,
  })
  @Expose()
  yearsOfExperience: number;

  @ApiProperty({
    description: 'Service associated with the barber specialization',
    type: ServiceDto,
  })
  @Expose()
  @Type(() => ServiceDto)
  service: ServiceDto;

  @ApiProperty({
    description: 'Price override for the specialization (optional)',
    example: 150.0,
  })
  @Expose()
  priceOverride: number;
}
