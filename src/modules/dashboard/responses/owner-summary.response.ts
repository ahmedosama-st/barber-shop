import { Expose } from 'class-transformer';

export class OwnerSummaryResponse {
  @Expose()
  totalEmployees: number;

  @Expose()
  averageRating: number;

  @Expose()
  totalAppointments: number;

  @Expose()
  totalRevenue: number;
}