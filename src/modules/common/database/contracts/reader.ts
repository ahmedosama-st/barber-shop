import { PaginatedResults } from '@common/helpers/paginated-results';
import { FindManyOptions } from 'typeorm';

export interface Reader<DTO> {
  findById(id: string): Promise<DTO>;
  findAll(limit: number, offset: number): Promise<PaginatedResults<DTO>>;
  findBy(query: FindManyOptions): Promise<PaginatedResults<DTO>>;
}
