import { Expose } from 'class-transformer';

export class EmployeePerformanceDto {
  @Expose()
  name: string;

  @Expose()
  appointments: number;

  @Expose()
  revenue: number;

  @Expose()
  rating: number;

  @Expose()
  performance: number;
}

export class EmployeePerformanceResponse {
  @Expose()
  employeePerformance: EmployeePerformanceDto[];
}
