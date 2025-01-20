import { UUID } from '@common/types/uuid.type';

export class WorkingHourDto {
  day: string;
  startTime: string;
  endTime: string;
  id: UUID;
}
