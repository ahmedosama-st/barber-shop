import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  LATITUDE_VALIDATOR,
  LONGITUDE_VALIDATOR,
  MOBILE_NUMBER_COUNTRY_CODE_VALIDATOR,
  MOBILE_NUMBER_VALIDATOR,
} from '@common/constants';
import { Type } from 'class-transformer';
import { CreateServiceRequest } from '@modules/service/requests/create-service.request';
import { CreateWorkingHourRequest } from '@modules/working-hours/requests/create-working-hour.request';
import { UUID } from '@common/types/uuid.type';

export class UpdateBranchProps extends PickType(BranchDto, [
  'latitude',
  'longitude',
  'countryCode',
  'thumbnailUrl',
  'phoneNumber',
  'workingHours',
  'services',
]) {}

export class UpdateBranchRequest extends IntersectionType(
  UpdateBranchProps,
  BranchDto,
) {
  @IsOptional()
  @IsString()
  @Matches(LONGITUDE_VALIDATOR.pattern, LONGITUDE_VALIDATOR.options)
  longitude: string;

  @IsOptional()
  @IsString()
  @Matches(
    MOBILE_NUMBER_COUNTRY_CODE_VALIDATOR.pattern,
    MOBILE_NUMBER_COUNTRY_CODE_VALIDATOR.options,
  )
  countryCode: string;

  @IsOptional()
  @IsString()
  @Matches(MOBILE_NUMBER_VALIDATOR.pattern, MOBILE_NUMBER_VALIDATOR.options)
  phoneNumber: string;

  @IsOptional()
  @IsString()
  @Matches(LATITUDE_VALIDATOR.pattern, LATITUDE_VALIDATOR.options)
  latitude: string;

  @IsString()
  @IsOptional()
  @Length(2, 20)
  street: string;

  @IsString()
  @IsOptional()
  @Length(2, 20)
  city: string;

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(999)
  buildingNumber: number;

  @IsNumber()
  @IsOptional()
  @Length(4, 6)
  postalCode: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateServiceRequest)
  services: CreateServiceRequest[];

  @IsOptional()
  @IsArray()
  @Type(() => String)
  removeServices: UUID[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateWorkingHourRequest)
  workingHours: CreateWorkingHourRequest[];

  @IsOptional()
  @IsArray()
  @Type(() => String)
  removeWorkingHours: UUID[];
}
