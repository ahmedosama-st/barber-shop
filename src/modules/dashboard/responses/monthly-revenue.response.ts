import { Expose } from 'class-transformer';

export class MonthlyRevenueDto {
  @Expose()
  month: string;

  @Expose()
  revenue: number;

  @Expose()
  appointments: number;
}

export class MonthlyRevenueResponse {
  @Expose()
  monthlyRevenue: MonthlyRevenueDto[];
}