import { Expose } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CompanyDto {
  @Expose()
  @ApiProperty({ example: 'شركة شورى للخدمات التجميلية' })
  name: string;

  @Expose()
  @ApiProperty({ example: '1010123456789' })
  commercial_registration_number: string;

  @Expose()
  @ApiProperty({ example: 'SA0380000000608010167519' })
  iban: string;
}

export class SummaryDto {
  @Expose()
  @ApiProperty({ example: 5 })
  active_branches: number;

  @Expose()
  @ApiProperty({ example: 4 })
  active_employees: number;

  @Expose()
  @ApiProperty({ example: 1 })
  inactive_employees: number;
}

export class CompanyProfileDto {
  @Expose()
  @ApiProperty({ type: CompanyDto })
  company: CompanyDto;

  @Expose()
  @ApiProperty({ type: SummaryDto })
  summary: SummaryDto;
}
