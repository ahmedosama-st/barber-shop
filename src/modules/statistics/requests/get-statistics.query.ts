import { IsDateString, IsNotEmpty } from 'class-validator';

export class GetStatisticsQuery {
  @IsDateString()
  @IsNotEmpty()
  from: string;
  @IsDateString()
  @IsNotEmpty()
  to: string;
}
