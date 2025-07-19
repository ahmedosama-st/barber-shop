import {
  IsNotEmpty,
  IsNumber,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';

export class CreateServiceRequest {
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
  @Min(15)
  @Max(60)
  averageDuration: number;
}
