import { Injectable } from '@nestjs/common';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { Repository } from 'typeorm';
import { CreateWorkingHourRequest } from '@modules/working-hours/requests/create-working-hour.request';
import { plainToInstance } from 'class-transformer';
import * as moment from 'moment';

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
      return plainToInstance(WorkingHourDto, entity, {
        groups: ['internal'],
      });
    }

    return plainToInstance(
      WorkingHourDto,
      await this.workingHourRepository.save({
        ...createWorkingHourRequest,
        from: moment().toDate(),
        to: moment().add(1, 'year').toDate(),
      }),
      { groups: ['internal'] },
    );
  }
}
