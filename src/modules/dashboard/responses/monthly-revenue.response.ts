import { Expose, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class MonthlyRevenueDto {
  @ApiProperty({
    description: 'Month name in Arabic',
    example: 'يناير',
  })
  @Expose()
  month: string;

  @ApiProperty({
    description: 'Total revenue for the month',
    example: 45000,
  })
  @Expose()
  revenue: number;

  @ApiProperty({
    description: 'Total number of appointments for the month',
    example: 180,
  })
  @Expose()
  appointments: number;
}

export class MonthlyRevenueResponse {
  @ApiProperty({
    description: 'Array of monthly revenue data',
    type: [MonthlyRevenueDto],
  })
  @Expose()
  @Type(() => MonthlyRevenueDto)
  monthlyRevenue: MonthlyRevenueDto[];
}
