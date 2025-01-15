import { UUID } from '@common/types/uuid.type';

export class ServiceDto {
  id: UUID;
  name: string;
  price: number;
  averageDuration: number;
}
