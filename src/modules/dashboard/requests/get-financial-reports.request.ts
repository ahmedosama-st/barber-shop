import { IsOptional, IsString } from 'class-validator';

export class GetFinancialReportsRequest {
  @IsOptional()
  @IsString()
  range?: string = '30d';
}
