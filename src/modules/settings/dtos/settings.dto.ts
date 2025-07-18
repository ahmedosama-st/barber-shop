import {
  IsNumber,
  IsOptional,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { BonusPercentageDto } from './bonus-percentage.dto';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class SettingsDto {
  @ApiPropertyOptional({
    description: 'Slot duration in minutes',
    minimum: 1,
    maximum: 60,
    example: 30,
  })
  @IsNumber()
  @Min(1)
  @Max(60) // Example: Slot duration in minutes (1-60)
  @IsOptional()
  slotDuration?: number;

  @ApiPropertyOptional({
    description: 'Tolerance in minutes for booking slots',
    minimum: 0,
    maximum: 30,
    example: 15,
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  @Max(30) // Example: Tolerance in minutes (0-30)
  slotTolerance?: number;

  @ApiPropertyOptional({
    description: 'Radius threshold in kilometers for location-based services',
    minimum: 0,
    example: 5,
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  radiusThresholdInKM?: number; // Radius threshold in kilometers

  @ApiPropertyOptional({
    description: 'Points deducted for booking cancellation',
    minimum: 0,
    example: 10,
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  bookingCancellationPointsDeduction?: number; // Points deducted for cancellation

  @ApiPropertyOptional({
    description: 'Penalty threshold in days for booking-related penalties',
    minimum: 0,
    example: 7,
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  bookingDaysPenaltyThreshold?: number; // Penalty threshold in days

  @ApiPropertyOptional({
    description: 'Customer bonus percentage (0-1)',
    minimum: 0,
    maximum: 1,
    example: 0.05,
  })
  @IsNumber()
  @Min(0)
  @Max(1) // Customer bonus percentage (0-1)
  @IsOptional()
  customerBonusPercentage?: number;

  @ApiPropertyOptional({
    description: 'Barber bonus percentage configuration',
    type: () => BonusPercentageDto,
  })
  @IsOptional() // Optional if you allow partial updates
  @ValidateNested() // Validates the nested object if it exists
  @Type(() => BonusPercentageDto)
  barberBonusPercentage?: BonusPercentageDto;

  @ApiPropertyOptional({
    description: 'Manager bonus percentage configuration',
    type: () => BonusPercentageDto,
  })
  @IsOptional()
  @ValidateNested() // Validates the nested object if it exists
  @Type(() => BonusPercentageDto)
  managerBonusPercentage?: BonusPercentageDto;

  @ApiPropertyOptional({
    description: 'Points to money conversion rate (0-1)',
    minimum: 0,
    maximum: 1,
    example: 0.01,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1) // Customer bonus percentage (0-1)
  pointsToMoneyConversionRate: number;

  @ApiPropertyOptional({
    description: 'Percentage of points awarded when someone uses your referral code',
    minimum: 0,
    maximum: 1,
    example: 0.1,
  })
  @IsNumber()
  @Min(0)
  @Max(1) // Referral bonus percentage (0-1)
  @IsOptional()
  referralBonusPercentage?: number; // Points percentage awarded when someone uses your referral code
  
  @IsOptional()
  @IsNumber()
  @Min(0)
  myFatoorahFee: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  transferFee: number;
}
