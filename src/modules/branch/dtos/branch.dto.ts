import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { ServiceDto } from '@modules/service/dtos/service.dto';

export class BranchDto {
  latitude: string;
  longitude: string;
  workingHours: WorkingHourDto[];
  services: ServiceDto[];
}
