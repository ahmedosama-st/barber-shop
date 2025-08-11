import { Expose } from 'class-transformer';

export class TopServiceDto {
  @Expose()
  name: string;

  @Expose()
  count: number;

  @Expose()
  percentage: number;

  @Expose()
  revenue: number;
}

export class TopServicesResponse {
  @Expose()
  topServices: TopServiceDto[];
}