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
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { BranchEntity } from '@modules/branch/entities/branch.entity';

export class BarberMapper {
  static toEntity(dto: Partial<BarberDto>): Partial<BarberEntity> {
    const entity = new BarberEntity();

    entity.id = dto.id ?? (v4() as UUID);
    entity.name = dto.name;
    entity.available = dto.available;
    entity.rating = dto.rating;
    entity.experience_years = dto.yearsOfExperience;
    entity.branch = dto.branch
      ? (BranchMapper.toEntity(dto.branch) as BranchEntity)
      : undefined;
    entity.user = dto.user
      ? (UserMapper.toEntity(dto.user) as UserEntity)
      : undefined;
    entity.bookings =
      (dto.bookings?.map(BookingMapper.toEntity) as BookingEntity[]) ??
      undefined;
    entity.specializations =
      (dto.specializations?.map(BarberSpecializationMapper.toEntity) as Partial<
        BarberSpecializationEntity[]
      >) ?? undefined;
    entity.workingHours =
      (dto.workingHours?.map(WorkingHourMapper.toEntity) as Partial<
        WorkingHourEntity[]
      >) ?? undefined;
    entity.workingHoursExclusions =
      dto.workingHoursExclusions?.map((exclusion) => {
        const workingHoursExclusion = new BarberWorkingHoursExclusionEntity();
        workingHoursExclusion.from = exclusion.from;
        workingHoursExclusion.to = exclusion.to;
        workingHoursExclusion.startTime = exclusion.startTime;
        workingHoursExclusion.endTime = exclusion.endTime;

        return workingHoursExclusion;
      }) ?? undefined;

    return entity;
  }
}
