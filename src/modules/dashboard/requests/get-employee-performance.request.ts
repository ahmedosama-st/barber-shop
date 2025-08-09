import { IsOptional, IsString } from 'class-validator';

export class GetEmployeePerformanceRequest {
  @IsOptional()
  @IsString()
  range?: string = 'monthly';
}
