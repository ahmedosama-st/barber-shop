import { Mapper } from '@common/database/contracts/mapper';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';
import { BookingMapper } from '@modules/booking/mappers/booking.mapper';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';
import { BarberWorkingHoursExclusionEntity } from '@modules/working-hours/entities/barber-working-hours-exclusion.entity';
import { BarberSpecializationMapper } from '@modules/barber/mappers/barber-specialization.mapper';
import { forwardRef, Inject } from '@nestjs/common';

export class BarberMapper extends Mapper<BarberEntity, BarberDto> {
  constructor(
    private readonly userMapper: UserMapper,
    private readonly workingHoursMapper: WorkingHourMapper,
    @Inject(forwardRef(() => BookingMapper))
    private readonly bookingMapper: BookingMapper,
    private readonly specializationMapper: BarberSpecializationMapper,
  ) {
    super();
  }

  entityToDto(entity: BarberEntity): BarberDto {
    return {
      id: entity.id,
      available: entity.available ?? false,
      bookings:
        entity.bookings?.map(
          this.bookingMapper.entityToDto.bind(this.bookingMapper),
        ) ?? [],
      rating: entity.rating,
      specializations:
        entity.specializations.map(
          this.specializationMapper.entityToDto.bind(this.specializationMapper),
        ) ?? [],
      workingHours:
        entity.workingHours?.map(
          this.workingHoursMapper.entityToDto.bind(this.workingHoursMapper),
        ) ?? [],
      workingHoursExclusions: entity.workingHoursExclusions?.map(
        (exclusion) => ({
          from: exclusion.from,
          to: exclusion.to,
          startTime: exclusion.startTime,
          endTime: exclusion.endTime,
        }),
      ),
      yearsOfExperience: entity.experience_years,
      user: this.userMapper.entityToDto(entity.user),
    };
  }

  dtoToEntity(dto: BarberDto): Partial<BarberEntity> {
    const entity = new BarberEntity();

    entity.id = dto.id ?? (v4() as UUID);
    entity.available = dto.available ?? false;
    entity.rating = dto.rating ?? 0;
    entity.experience_years = dto.yearsOfExperience;
    entity.bookings = [];
    entity.specializations =
      dto.specializations?.map(
        this.specializationMapper.dtoToEntity.bind(this.specializationMapper),
      ) ?? [];
    entity.workingHours =
      dto.workingHours?.map(
        this.workingHoursMapper.dtoToEntity.bind(this.workingHoursMapper),
      ) ?? [];
    entity.workingHoursExclusions =
      dto.workingHoursExclusions?.map((exclusion) => {
        const workingHoursExclusion = new BarberWorkingHoursExclusionEntity();
        workingHoursExclusion.from = exclusion.from;
        workingHoursExclusion.to = exclusion.to;
        workingHoursExclusion.startTime = exclusion.startTime;
        workingHoursExclusion.endTime = exclusion.endTime;

        return workingHoursExclusion;
      }) ?? [];

    return entity;
  }
}
