import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class FilterShopsRequest {
  @ApiProperty({
    description: 'Filter shops by name',
    required: false,
    example: 'Elite Barbershop',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'Filter shops that are currently open',
    required: false,
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  openNow?: boolean;

  @ApiProperty({
    description: 'Filter shops by minimum rating',
    required: false,
    example: 4.5,
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  rate?: number;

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
    description: 'Filter shops by available services',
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
  @IsNumber()
  @Min(1)
  @Max(20)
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

  /*
   * NOTE
   * favorites: boolean // filter by user favorites
   * salonSpecialist: string; // Filter by barber
   * */
}
