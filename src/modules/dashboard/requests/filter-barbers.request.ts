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

class RatingFilter {
  @IsNotEmpty()
  @IsEnum(ComparisonOperatorEnum)
  operator: ComparisonOperatorEnum;

  @IsNotEmpty()
  @IsNumber()
  value: number;
}

export class FilterBarbersRequest {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  branchIds?: UUID[];

  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => RatingFilter)
  rating: RatingFilter;
}
