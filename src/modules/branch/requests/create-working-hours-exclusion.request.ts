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

export class CreateWorkingHoursExclusionRequest {
  @IsUUID(4)
  @IsNotEmpty()
  entityId: UUID;

  @IsNotEmpty()
  @IsIn(['BranchEntity', 'BarberEntity'])
  @IsString()
  entityType: 'BranchEntity' | 'BarberEntity';

  @IsNotEmpty()
  @IsDateString({ strict: true })
  from: Date;

  @IsNotEmpty()
  @IsDateString({ strict: true })
  @IsAfter('from', { message: '`to` cannot be before `from`' })
  to: Date;

  @IsOptional()
  @IsString()
  @Matches(WORKING_HOURS_VALIDATOR.pattern, { message: 'Invalid time format' })
  startTime: string;

  @IsOptional()
  @IsString()
  @Matches(WORKING_HOURS_VALIDATOR.pattern, { message: 'Invalid time format' })
  endTime: string;
}
