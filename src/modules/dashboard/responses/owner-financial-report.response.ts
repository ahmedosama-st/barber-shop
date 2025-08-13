import { Expose, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class TransactionDto {
  @ApiProperty({
    description: 'Transaction date',
    example: '2024-01-15',
  })
  @Expose()
  date: string;

  @ApiProperty({
    description: 'Transaction amount',
    example: 250,
  })
  @Expose()
  amount: number;

  @ApiProperty({
    description: 'Transaction description',
    example: 'قص شعر وحلاقة ذقن',
  })
  @Expose()
  description: string;
}

export class OwnerFinancialReportResponse {
  @ApiProperty({
    description: 'Total revenue for the specified period',
    example: 125000,
  })
  @Expose()
  totalRevenue: number;

  @ApiProperty({
    description: 'Array of transaction details',
    type: [TransactionDto],
  })
  @Expose()
  @Type(() => TransactionDto)
  transactions: TransactionDto[];
}
