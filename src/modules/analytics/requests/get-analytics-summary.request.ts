import { IsDateString, IsNotEmpty } from 'class-validator';

export class GetAnalyticsSummaryRequest {
  @IsDateString()
  @IsNotEmpty()
  from: string;
  @IsDateString()
  @IsNotEmpty()
  to: string;
}
