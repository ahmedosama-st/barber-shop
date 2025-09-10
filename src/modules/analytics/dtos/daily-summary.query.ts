import { IsDateString, IsInt, IsOptional, IsUUID, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { UUID } from '@common/types/uuid.type';

export class DailySummaryQuery {
  @ApiProperty({
    description: 'Start date for filtering (YYYY-MM-DD)',
    example: '2023-01-01',
    required: false,
  })
  @IsOptional()
  @IsDateString({ strict: true })
  from_date?: string;

  @ApiProperty({
    description: 'End date for filtering (YYYY-MM-DD)',
    example: '2023-01-31',
    required: false,
  })
  @IsOptional()
  @IsDateString({ strict: true })
  to_date?: string;

  @ApiProperty({
    description: 'Branch ID for filtering',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  branch_id?: UUID;

  @ApiProperty({
    description: 'Employee (barber) ID for filtering',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  employee_id?: UUID;

  @ApiProperty({
    description: 'Service ID for filtering',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  service_id?: UUID;

  @ApiProperty({
    description: 'Page number for pagination',
    example: 1,
    default: 1,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty({
    description: 'Number of items per page',
    example: 10,
    default: 10,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;
}
