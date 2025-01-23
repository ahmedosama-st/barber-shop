import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import {
  IsArray,
  IsNotEmpty,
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
import { ApiProperty } from '@nestjs/swagger';

class CreateBranchProps extends PickType(BranchDto, [
  'latitude',
  'longitude',
  'workingHours',
  'services',
  'phoneNumber',
  'countryCode',
  'buildingNumber',
  'city',
  'postalCode',
  'street',
]) {}

export class CreateBranchRequest extends IntersectionType(
  CreateBranchProps,
  BranchDto,
) {
  @IsNotEmpty()
  @IsString()
  @Matches(LONGITUDE_VALIDATOR.pattern, LONGITUDE_VALIDATOR.options)
  @ApiProperty({
    example: '30.0444',
    type: String,
    description: 'Longitude of the branch location',
  })
  longitude: string;

  @IsNotEmpty()
  @IsString()
  @Matches(
    MOBILE_NUMBER_COUNTRY_CODE_VALIDATOR.pattern,
    MOBILE_NUMBER_COUNTRY_CODE_VALIDATOR.options,
  )
  @ApiProperty({
    example: '+966',
    type: String,
    description: 'Country code of the branch phone number',
  })
  countryCode: string;

  @IsNotEmpty()
  @IsString()
  @Matches(MOBILE_NUMBER_VALIDATOR.pattern, MOBILE_NUMBER_VALIDATOR.options)
  @ApiProperty({
    example: '555555555',
    type: String,
    description: 'Phone number of the branch',
  })
  phoneNumber: string;

  @IsNotEmpty()
  @IsString()
  @Matches(LATITUDE_VALIDATOR.pattern, LATITUDE_VALIDATOR.options)
  @ApiProperty({
    example: '31.2357',
    type: String,
    description: 'Latitude of the branch location',
  })
  latitude: string;

  @IsString()
  @IsNotEmpty()
  @Length(2, 20)
  @ApiProperty({
    example: '2929, Raihana bint Zaid',
    type: String,
    description: 'The street of the branch',
  })
  street: string;

  @IsString()
  @IsNotEmpty()
  @Length(2, 20)
  @ApiProperty({
    example: 'Riyadh',
    type: String,
    description: 'City of the branch location',
  })
  city: string;

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(999)
  @ApiProperty({
    example: '18',
    type: String,
    description: 'Building number at which the shop resides',
  })
  buildingNumber: number;

  @IsNumber()
  @IsOptional()
  @Length(4, 6)
  @ApiProperty({
    example: '12345',
    type: String,
    description: 'Building number at which the shop resides',
  })
  postalCode: string;

  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateServiceRequest)
  @ApiProperty({
    type: Array<CreateServiceRequest>,
    description: 'List of services the shop provides',
    example: [
      {
        name: 'Hair cut and styling',
        price: 50,
        averageDuration: 20,
      },
    ],
  })
  services: CreateServiceRequest[];

  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateWorkingHourRequest)
  @ApiProperty({
    type: Array<CreateWorkingHourRequest>,
    description: 'List of working hours for the shop',
    example: [
      {
        day: 'Monday',
        startTime: '08:00',
        endTime: '17:00',
      },
    ],
  })
  workingHours: CreateWorkingHourRequest[];
}
