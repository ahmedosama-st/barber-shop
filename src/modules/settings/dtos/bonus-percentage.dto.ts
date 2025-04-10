// bonus-percentage.dto.ts
import { IsNumber, IsOptional, Max, Min } from 'class-validator';

export class BonusPercentageDto {
  @IsNumber()
  @Min(0)
  @Max(1) // Ensures the value is between 0 and 1
  @IsOptional()
  one: number;

  @IsNumber()
  @Min(0)
  @Max(1)
  @IsOptional()
  two: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  @Max(1)
  three: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  @Max(1)
  four: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  @Max(1)
  five: number;
}
