import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Transform, Type } from 'class-transformer';
import { UUID } from '@common/types/uuid.type';
import dayjs from 'dayjs';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { BranchDto } from '@modules/branch/dtos/branch.dto';

export class WorkingHourExclusionDto {
  @ApiProperty({
    description: 'Identifier for the working hour exclusion',
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @Expose()
  id: UUID;

  @ApiProperty({
    description: 'Unique identifier for the entity (barber or branch)',
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @Expose()
  entityId: UUID;

  @ApiProperty({
    description: 'Type of the entity (barber or branch)',
    example: 'barber',
  })
  @Expose()
  entityType: 'BranchEntity' | 'BarberEntity';

  @ApiProperty({
    description: 'Owner of the working hour exclusion (barber or branch)',
    type: () => [BarberDto, BranchDto],
  })
  @Exclude()
  @Type((v) => {
    return v.object.entityType === 'BarberEntity' ? BarberDto : BranchDto;
  })
  owner: BarberDto | BranchDto;

  @ApiProperty({
    description: 'Start time of the working hour exclusion',
    example: '09:00',
  })
  @Expose()
  @Transform(({ value }) => dayjs(value, ['HH:mm:ss', 'HH:mm']).format('HH:mm'))
  startTime: string;

  @ApiProperty({
    description: 'End time of the working hour exclusion',
    example: '17:00',
  })
  @Expose()
  @Transform(({ value }) => dayjs(value, ['HH:mm:ss', 'HH:mm']).format('HH:mm'))
  endTime: string;

  @ApiProperty({
    description: 'Starting date of time off',
    type: Date,
    example: '2025-01-01',
  })
  @Expose()
  from: Date;

  @ApiProperty({
    description: 'Ending date of time off',
    type: Date,
    example: '2025-01-15',
  })
  @Expose()
  to: Date;
}
