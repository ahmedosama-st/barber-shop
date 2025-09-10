import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
} from 'class-validator';
import { WORKING_HOURS_VALIDATOR } from '@common/constants';
import { IsAfter } from '@common/validators/is-after.validator';
import { UUID } from '@common/types/uuid.type';
import { ApiProperty } from '@nestjs/swagger';

export class CreateWorkingHoursExclusionRequest {
  @ApiProperty({
    description: 'ID of the entity (branch or barber) to create exclusion for',
    format: 'uuid',
    example: '8a3fa390-9b1c-4c5f-b40e-86f283c2d6c1',
  })
  @IsUUID(4)
  @IsNotEmpty()
  entityId: UUID;

  @ApiProperty({
    description: 'Type of entity for the exclusion',
    enum: ['BranchEntity', 'BarberEntity'],
    example: 'BranchEntity',
  })
  @IsNotEmpty()
  @IsIn(['BranchEntity', 'BarberEntity'])
  @IsString()
  entityType: 'BranchEntity' | 'BarberEntity';

  @ApiProperty({
    description: 'Start date of the exclusion period',
    format: 'date-time',
    example: '2024-01-15T00:00:00.000Z',
  })
  @IsNotEmpty()
  @IsDateString({ strict: true })
  from: Date;

  @ApiProperty({
    description: 'End date of the exclusion period',
    format: 'date-time',
    example: '2024-01-16T00:00:00.000Z',
  })
  @IsNotEmpty()
  @IsDateString({ strict: true })
  @IsAfter('from', { message: '`to` cannot be before `from`' })
  to: Date;

  @ApiProperty({
    description: 'Start time for partial day exclusions (HH:mm format)',
    required: false,
    pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$',
    example: '09:00',
  })
  @IsOptional()
  @IsString()
  @Matches(WORKING_HOURS_VALIDATOR.pattern, { message: 'Invalid time format' })
  startTime: string;

  @ApiProperty({
    description: 'End time for partial day exclusions (HH:mm format)',
    required: false,
    pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$',
    example: '17:00',
  })
  @IsOptional()
  @IsString()
  @Matches(WORKING_HOURS_VALIDATOR.pattern, { message: 'Invalid time format' })
  endTime: string;
}
