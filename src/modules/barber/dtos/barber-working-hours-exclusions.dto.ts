import { UUID } from '@common/types/uuid.type';

export class BarberWorkingHoursExclusionsDto {
  from: Date;
  to: Date;
  startTime: string;
  endTime: string;
  barberID: UUID;
}
