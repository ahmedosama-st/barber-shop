import {
  IsNotEmpty,
  IsNumber,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateServiceRequest {
  @ApiProperty({
    description: 'Name of the service',
    minLength: 1,
    maxLength: 15,
    example: 'Haircut',
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 15)
  name: string;

  @ApiProperty({
    description: 'Price of the service in currency units',
    minimum: 1,
    maximum: 1000,
    example: 25,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  @Max(1000)
  price: number;

  @ApiProperty({
    description: 'Average duration of the service in minutes',
    minimum: 10,
    maximum: 60,
    example: 30,
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(10)
  @Max(60)
  averageDuration: number;
}
