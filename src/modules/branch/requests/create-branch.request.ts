import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import {
  IsArray,
  IsNotEmpty,
  IsString,
  Matches,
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

class CreateBranchProps extends PickType(BranchDto, [
  'latitude',
  'longitude',
  'workingHours',
  'services',
  'phoneNumber',
  'countryCode',
]) {}

export class CreateBranchRequest extends IntersectionType(
  CreateBranchProps,
  BranchDto,
) {
  @IsNotEmpty()
  @IsString()
  @Matches(LONGITUDE_VALIDATOR.pattern, LONGITUDE_VALIDATOR.options)
  longitude: string;

  @IsNotEmpty()
  @IsString()
  @Matches(
    MOBILE_NUMBER_COUNTRY_CODE_VALIDATOR.pattern,
    MOBILE_NUMBER_COUNTRY_CODE_VALIDATOR.options,
  )
  countryCode: string;

  @IsNotEmpty()
  @IsString()
  @Matches(MOBILE_NUMBER_VALIDATOR.pattern, MOBILE_NUMBER_VALIDATOR.options)
  phoneNumber: string;

  @IsNotEmpty()
  @IsString()
  @Matches(LATITUDE_VALIDATOR.pattern, LATITUDE_VALIDATOR.options)
  latitude: string;

  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateServiceRequest)
  services: CreateServiceRequest[];

  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateWorkingHourRequest)
  workingHours: CreateWorkingHourRequest[];
}
