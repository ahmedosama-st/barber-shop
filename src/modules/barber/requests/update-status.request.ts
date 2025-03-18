import { CreateWorkingHourExclusionRequest } from '@modules/working-hours/requests/create-working-hour-exclusion.request';

export class UpdateStatusRequest {
  status: 'Available' | 'Unavailable';
  exclusions: CreateWorkingHourExclusionRequest[];
}
