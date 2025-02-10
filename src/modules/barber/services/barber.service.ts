import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { UUID } from '@common/types/uuid.type';
import { SlotAvailabilityEnum } from '@common/enums/slot-availability.enum';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { GetBarberScheduleRequest } from '@modules/barber/requests/get-barber-schedule.request';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { Collection } from '@common/helpers/collection';
import { BarberMapper } from '@modules/barber/mappers/barber.mapper';

@Injectable()
export class BarberService {
  constructor(
    @InjectRepository(BarberEntity)
    private barberRepository: Repository<BarberEntity>,
    @InjectRepository(TimeSlotEntity)
    private timeSlotRepository: Repository<TimeSlotEntity>,
    @InjectRepository(ServiceEntity)
    private serviceRepository: Repository<ServiceEntity>,
    private barberMapper: BarberMapper,
  ) {}

  async getSchedule(
    barberId: UUID,
    getBarberScheduleRequest: GetBarberScheduleRequest,
  ) {
    const timeslots = await this.getTimeSlots(
      barberId,
      getBarberScheduleRequest.date,
    );
    const services = await this.serviceRepository.findBy({
      id: In(getBarberScheduleRequest.services),
    });

    return await this.groupTimeSlotsByDuration(timeslots, services);
  }

  async findById(barberId: UUID) {
    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
    });

    if (!barber) {
      throw new NotFoundException('Barber not found');
    }

    return this.barberMapper.entityToDto(barber);
  }

  private async groupTimeSlotsByDuration(
    timeslots: TimeSlotEntity[],
    services: ServiceDto[],
  ): Promise<TimeSlotEntity[]> {
    if (timeslots.length === 0 || services.length === 0) {
      throw new BadRequestException('No available timeslots or services');
    }

    const groupedSlots: TimeSlotEntity[] = [];

    const totalDuration = services.reduce(
      (sum, service) => sum + service.averageDuration,
      0,
    );

    // Determine the appropriate slot count
    let slotsNeeded: number;
    const remainder = totalDuration % 30;

    if (totalDuration <= 60 || remainder <= 15) {
      slotsNeeded = Math.round(totalDuration / 30);
    } else {
      slotsNeeded = Math.ceil(totalDuration / 30);
    }

    if (!slotsNeeded) {
      throw new BadRequestException(
        'Something went wrong, Please double check selected services',
      );
    }

    for (let i = 0; i <= timeslots.length - slotsNeeded; i += slotsNeeded) {
      const chunk = timeslots.slice(i, i + slotsNeeded);

      const allSlotsAvailable = chunk.every(
        (slot) => slot.status === SlotAvailabilityEnum.Available,
      );
      if (allSlotsAvailable) {
        const processedChunk = chunk.map((slot) =>
          Collection.from(slot).take(['date', 'startTime', 'endTime']).fold(),
        );

        groupedSlots.push({
          ...processedChunk[0],
          endTime: processedChunk[processedChunk.length - 1].endTime,
        });
      }
    }

    return groupedSlots;
  }

  private async getTimeSlots(barberId: UUID, date: Date) {
    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
    });

    if (!barber) {
      throw new NotFoundException('Barber not found');
    }

    return this.timeSlotRepository
      .createQueryBuilder('ts')
      .leftJoin('ts.barber', 'barber')
      .leftJoin(
        'barber.workingHoursExclusions',
        'exclusions',
        'ts.date BETWEEN exclusions.from AND exclusions.to AND (' +
          '(exclusions.startTime IS NULL AND exclusions.endTime IS NULL) OR ' +
          '(ts.startTime >= exclusions.startTime AND ts.endTime <= exclusions.endTime)' +
          ')',
      )
      .where('ts.barber_id = :barberId', { barberId })
      .andWhere('exclusions.id IS NULL')
      .andWhere('ts.date = :date', { date })
      .orderBy('ts.date', 'ASC')
      .addOrderBy('ts.startTime', 'ASC')
      .getMany();
  }
}
