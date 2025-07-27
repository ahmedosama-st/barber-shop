import { Expose } from 'class-transformer';

export class TransactionDto {
  @Expose()
  date: string;

  @Expose()
  amount: number;

  @Expose()
  description: string;
}

export class OwnerFinancialReportResponse {
  @Expose()
  totalRevenue: number;

  @Expose()
  transactions: TransactionDto[];
}
