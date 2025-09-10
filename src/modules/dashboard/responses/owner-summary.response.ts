import { Expose } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class OwnerSummaryResponse {
  @ApiProperty({
    description: 'Total number of employees in all branches',
    example: 25,
  })
  @Expose()
  totalEmployees: number;

  @ApiProperty({
    description: 'Average rating across all services',
    example: 4.5,
  })
  @Expose()
  averageRating: number;

  @ApiProperty({
    description: 'Total number of appointments for the specified period',
    example: 450,
  })
  @Expose()
  totalAppointments: number;

  @ApiProperty({
    description: 'Total revenue for the specified period',
    example: 125000,
  })
  @Expose()
  totalRevenue: number;
}
