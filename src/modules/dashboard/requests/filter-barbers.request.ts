import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { UUID } from '@common/types/uuid.type';
import { Type } from 'class-transformer';
import { ComparisonOperatorEnum } from '@common/enums/comparison-operator.enum';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class RatingFilter {
  @ApiProperty({
    description: 'Comparison operator for rating filter',
    enum: ComparisonOperatorEnum,
    example: ComparisonOperatorEnum.GreaterThan,
  })
  @IsNotEmpty()
  @IsEnum(ComparisonOperatorEnum)
  operator: ComparisonOperatorEnum;

  @ApiProperty({
    description: 'Rating value to compare against',
    example: 4.0,
  })
  @IsNotEmpty()
  @IsNumber()
  value: number;
}

export class FilterBarbersRequest {
  @ApiPropertyOptional({
    description: 'Filter by barber name',
    example: 'أحمد محمد',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Filter by branch IDs',
    type: [String],
    example: ['123e4567-e89b-12d3-a456-426614174000'],
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  branchIds?: UUID[];

  @ApiPropertyOptional({
    description: 'Filter by availability status',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;

  @ApiPropertyOptional({
    description: 'Filter by rating criteria',
    type: RatingFilter,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => RatingFilter)
  rating: RatingFilter;

  @ApiPropertyOptional({
    description: 'Request dashboard format with summary statistics',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isDashboard?: boolean;
}
