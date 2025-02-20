import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';
import { BarberWorkingHoursExclusionEntity } from '@modules/working-hours/entities/barber-working-hours-exclusion.entity';
import { BarberSpecializationMapper } from '@modules/barber/mappers/barber-specialization.mapper';
import { BookingMapper } from '@modules/booking/mappers/booking.mapper';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';
import { BarberSpecializationEntity } from '@modules/barber/entities/barber-specialization.entity';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { BookingEntity } from '@modules/booking/entities/booking.entity';

export class BarberMapper {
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
