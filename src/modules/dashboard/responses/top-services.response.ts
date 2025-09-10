import { Expose, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class TopServiceDto {
  @ApiProperty({
    description: 'Service ID',
    example: 1,
  })
  @Expose()
  id: number;

  @ApiProperty({
    description: 'Service name',
    example: 'قص شعر كلاسيكي',
  })
  @Expose()
  name: string;

  @ApiProperty({
    description: 'Number of bookings for this service',
    example: 45,
  })
  @Expose()
  count: number;
  @Expose()
  percentage: number;
  @ApiProperty({
    description: 'Total revenue generated from this service',
    example: 2250,
  })
  @Expose()
  revenue: number;
}

export class TopServicesResponse {
  @ApiProperty({
    description: 'Array of top services data',
    type: [TopServiceDto],
  })
  @Expose()
  @Type(() => TopServiceDto)
  topServices: TopServiceDto[];
}
