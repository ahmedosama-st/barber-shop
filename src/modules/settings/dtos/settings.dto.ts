import {
  IsNumber,
  IsOptional,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { BonusPercentageDto } from './bonus-percentage.dto';
import { Type } from 'class-transformer';

export class SettingsDto {
  @IsNumber()
  @Min(1)
  @Max(60) // Example: Slot duration in minutes (1-60)
  @IsOptional()
  slotDuration?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  @Max(30) // Example: Tolerance in minutes (0-30)
  slotTolerance?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  radiusThresholdInKM?: number; // Radius threshold in kilometers

  @IsNumber()
  @Min(0)
  @IsOptional()
  bookingCancellationPointsDeduction?: number; // Points deducted for cancellation

  @IsNumber()
  @Min(0)
  @IsOptional()
  bookingDaysPenaltyThreshold?: number; // Penalty threshold in days

  @IsNumber()
  @Min(0)
  @Max(1) // Customer bonus percentage (0-1)
  @IsOptional()
  customerBonusPercentage?: number;

  @IsOptional() // Optional if you allow partial updates
  @ValidateNested() // Validates the nested object if it exists
  @Type(() => BonusPercentageDto)
  barberBonusPercentage?: BonusPercentageDto;

  @IsOptional()
  @ValidateNested() // Validates the nested object if it exists
  @Type(() => BonusPercentageDto)
  managerBonusPercentage?: BonusPercentageDto;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1) // Customer bonus percentage (0-1)
  pointsToMoneyConversionRate: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  myFatoorahFee: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  transferFee: number;
}
