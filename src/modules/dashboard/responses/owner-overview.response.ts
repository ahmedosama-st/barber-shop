import { Expose } from 'class-transformer';

export class OwnerOverviewResponse {
  @Expose()
  totalBranches: number;

  @Expose()
  totalEmployees: number;

  @Expose()
  todayTransactionsCount: number;
}
