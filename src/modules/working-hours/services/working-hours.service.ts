import { Injectable } from '@nestjs/common';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { FindManyOptions, Repository } from 'typeorm';
import { CreateWorkingHourRequest } from '@modules/working-hours/requests/create-working-hour.request';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';

@Injectable()
export class WorkingHoursService {
  constructor(
    @InjectRepository(WorkingHourEntity)
    private readonly workingHourRepository: Repository<WorkingHourEntity>,
    private readonly workingHourMapper: WorkingHourMapper,
  ) {}

  async findOrCreate(
    createWorkingHourRequest: CreateWorkingHourRequest,
  ): Promise<WorkingHourDto> {
    const entity = await this.workingHourRepository.findOneBy({
      day: createWorkingHourRequest.day,
      startTime: createWorkingHourRequest.startTime,
      endTime: createWorkingHourRequest.endTime,
    });

    if (entity) {
      return this.workingHourMapper.entityToDto(entity);
    }

    return this.workingHourMapper.entityToDto(
      await this.workingHourRepository.save(createWorkingHourRequest),
    );
  }

  async findBy(options: FindManyOptions): Promise<WorkingHourEntity[]> {
    return await this.workingHourRepository.find(options);
  }
}
