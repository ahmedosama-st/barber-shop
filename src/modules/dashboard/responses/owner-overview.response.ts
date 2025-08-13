import { Expose } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class OwnerOverviewResponse {
  @ApiProperty({
    description: 'Total number of branches owned',
    example: 5,
  })
  @Expose()
  totalBranches: number;

  @ApiProperty({
    description: 'Total number of employees across all branches',
    example: 25,
  })
  @Expose()
  totalEmployees: number;

  @ApiProperty({
    description: 'Number of transactions completed today',
    example: 42,
  })
  @Expose()
  todayTransactionsCount: number;
}
