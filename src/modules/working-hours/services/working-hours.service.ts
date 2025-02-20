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
      return WorkingHourMapper.entityToDto(entity);
    }

    return WorkingHourMapper.entityToDto(
      await this.workingHourRepository.save(createWorkingHourRequest),
    );
  }

  async findBy(options: FindManyOptions): Promise<WorkingHourEntity[]> {
    return await this.workingHourRepository.find(options);
  }
}
