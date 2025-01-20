import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import {
  IsNotEmpty,
  IsNumber,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';

class CreateServiceProp extends PickType(ServiceDto, [
  'name',
  'price',
  'averageDuration',
]) {}

export class CreateServiceRequest extends IntersectionType(
  CreateServiceProp,
  ServiceDto,
) {
  @IsNotEmpty()
  @IsString()
  @Length(1, 15)
  name: string;

  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  @Max(1000)
  price: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(5)
  @Max(60)
  averageDuration: number;
}
