import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';
import { BarberWorkingHoursExclusionEntity } from '@modules/working-hours/entities/barber-working-hours-exclusion.entity';
import { BarberSpecializationMapper } from '@modules/barber/mappers/barber-specialization.mapper';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { BookingMapper } from '@modules/booking/mappers/booking.mapper';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { BarberSpecializationEntity } from '@modules/barber/entities/barber-specialization.entity';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { MapOptions } from '@common/database/map-options.interface';
import { isNil } from 'lodash';
import { Collection } from '@common/helpers/collection';

export class BarberMapper {
  static entityToDto(entity: BarberEntity, mapOptions?: MapOptions): BarberDto {
    return Collection.from({
      id: entity.id,
      available: entity.available ?? false,
      branch:
        !isNil(mapOptions) && mapOptions.load?.includes('branch')
          ? BranchMapper.entityToDto(entity.branch)
          : undefined,
      bookings:
        !isNil(mapOptions) && mapOptions.load?.includes('bookings')
          ? entity.bookings?.map((booking) =>
              BookingMapper.entityToDto(booking),
            ) ?? []
          : undefined,
      rating: entity.rating,
      specializations:
        !isNil(mapOptions) && mapOptions.load?.includes('specialization')
          ? entity.specializations.map(
              BarberSpecializationMapper.entityToDto,
            ) ?? []
          : undefined,
      workingHours:
        !isNil(mapOptions) && mapOptions.load?.includes('workingHour')
          ? entity.workingHours?.map(WorkingHourMapper.entityToDto) ?? []
          : undefined,
      workingHoursExclusions:
        !isNil(mapOptions) && mapOptions.load?.includes('exclusion')
          ? entity.workingHoursExclusions?.map((exclusion) => ({
              from: exclusion.from,
              to: exclusion.to,
              startTime: exclusion.startTime,
              endTime: exclusion.endTime,
            }))
          : undefined,
      yearsOfExperience: entity.experience_years,
      user: UserMapper.entityToDto(entity.user),
    }).fold();
  }

  static dtoToEntity(dto: BarberDto): Partial<BarberEntity> {
    const entity = new BarberEntity();

    entity.id = dto.id ?? (v4() as UUID);
    entity.available = dto.available ?? false;
    entity.rating = dto.rating ?? 0;
    entity.experience_years = dto.yearsOfExperience;
    entity.bookings =
      (dto.bookings?.map(BookingMapper.dtoToEntity) as BookingEntity[]) ?? [];
    entity.specializations =
      (dto.specializations?.map(
        BarberSpecializationMapper.dtoToEntity,
      ) as Partial<BarberSpecializationEntity[]>) ?? [];
    entity.workingHours =
      (dto.workingHours?.map(WorkingHourMapper.dtoToEntity) as Partial<
        WorkingHourEntity[]
      >) ?? [];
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
