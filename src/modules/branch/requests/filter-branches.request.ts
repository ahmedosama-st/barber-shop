import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class FilterBranchesRequest {
  @ApiProperty({
    description: 'Filter branches by name',
    required: false,
    example: 'Downtown Branch',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'Filter branches that are currently open',
    required: false,
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  openNow?: boolean;

  @ApiProperty({
    description: 'Filter branches by minimum rating',
    required: false,
    example: 4.5,
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  rate?: number;

  @ApiProperty({
    description: 'Filter branches by shopId',
    required: false,
    example: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
  })
  @IsOptional()
  @IsUUID()
  shopId?: string;

  @ApiProperty({
    description: 'Longitude coordinate for location-based filtering',
    required: false,
    example: -74.006,
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  longitude: number;

  @ApiProperty({
    description: 'Latitude coordinate for location-based filtering',
    required: false,
    example: 40.7128,
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  latitude: number;

  @ApiProperty({
    description: 'Filter branches by available services',
    required: false,
    type: [String],
    example: ['haircut', 'beard-trim'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  services?: string[];

  @ApiProperty({
    description: 'Maximum number of results to return',
    required: false,
    minimum: 1,
    maximum: 20,
    default: 10,
    example: 10,
  })
  @IsOptional()
  @IsString()
  barberName?: string;

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',') : value,
  )
  branchIds?: string[];

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(500)
  @Type(() => Number)
  limit: number = 10;

  @ApiProperty({
    description: 'Number of results to skip for pagination',
    required: false,
    minimum: 0,
    default: 0,
    example: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  offset: number = 0;
}
