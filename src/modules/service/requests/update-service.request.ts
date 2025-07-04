import {
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';

export class UpdateServiceRequest {
  @IsOptional()
  @IsString()
  @Length(1, 15)
  name: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(1000)
  price: number;

  @IsOptional()
  @IsNumber()
  @Min(5)
  @Max(60)
  averageDuration: number;
}
