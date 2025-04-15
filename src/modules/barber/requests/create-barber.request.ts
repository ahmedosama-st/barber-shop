import {
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { CreateWorkingHourRequest } from '@modules/working-hours/requests/create-working-hour.request';
import { UUID } from '@common/types/uuid.type';
import { RolesEnum } from '@common/enums/roles.enum';
import { CreateSpecialityRequest } from '@modules/barber/requests/create-speciality.request';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBarberRequest {
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'User email',
    example: 'johnDoe@gmail.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'User password',
    example: 'password',
  })
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({
    description: 'Phone Number without country code',
    example: '552121221',
  })
  @IsNotEmpty()
  @MinLength(9)
  @MaxLength(9)
  @IsString()
  @Matches(/^(5\d{8})$/, { message: 'Invalid phone number' })
  phoneNumber: string;

  @ApiProperty({
    description: 'Country code',
    example: '+966',
  })
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(5)
  countryCode: string;

  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  yearsOfExperience: number;

  @ValidateIf((self: CreateBarberRequest) => {
    return self.role !== RolesEnum.Owner;
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateSpecialityRequest)
  specialties: CreateSpecialityRequest[];

  @ValidateIf((self: CreateBarberRequest) => {
    return self.role !== RolesEnum.Owner;
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateWorkingHourRequest)
  workingHours: CreateWorkingHourRequest[];

  @IsUUID(4)
  @IsNotEmpty()
  branchId: UUID;

  @IsNotEmpty()
  @IsEnum(RolesEnum)
  role: RolesEnum;
}
