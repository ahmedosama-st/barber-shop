import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOneOptions, In, Repository } from 'typeorm';
import { UUID } from '@common/types/uuid.type';
import { SlotAvailabilityEnum } from '@modules/booking/enums/slot-availability.enum';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { GetBarberScheduleRequest } from '@modules/barber/requests/get-barber-schedule.request';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { SLOT_DURATION } from '@common/constants';
import { concat, every, isEmpty, map, pick, slice, uniqBy } from 'lodash';
import { utc } from 'moment';
import { plainToInstance } from 'class-transformer';
import { BarberDto } from '@modules/barber/dtos/barber.dto';

@Injectable()
export class BarberService {
  constructor(
    @InjectRepository(BarberEntity)
    private barberRepository: Repository<BarberEntity>,
    @InjectRepository(TimeSlotEntity)
    private timeSlotRepository: Repository<TimeSlotEntity>,
    @InjectRepository(ServiceEntity)
    private serviceRepository: Repository<ServiceEntity>,
  ) {}

  async getSchedule(
    barberId: UUID,
    getBarberScheduleRequest: GetBarberScheduleRequest,
  ) {
    const timeslots = await this.getTimeSlots(barberId);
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

    return plainToInstance(BarberDto, barber);
  }

  async findOneBy(options: FindOneOptions) {
    const barber = await this.barberRepository.findOne(options);

    if (!barber) {
      throw new NotFoundException('Barber not found');
    }

    return plainToInstance(BarberDto, barber);
  }

  async updateRating(barberId: UUID, rating: number) {
    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
    });

    if (!barber) {
      throw new NotFoundException('Barber not found');
    }

    barber.rating = rating;

    return this.barberRepository.save(barber);
  }

  private async groupTimeSlotsByDuration(
    timeslots: TimeSlotEntity[],
    services: ServiceDto[],
  ): Promise<any> {
    if (timeslots.length === 0 || services.length === 0) {
      throw new BadRequestException('No available timeslots or services');
    }

    const groupedSlots = new Map();

    const totalDuration = services.reduce(
      (sum, service) => sum + service.averageDuration,
      0,
    );

    let slotsNeeded: number;
    const remainder = totalDuration % SLOT_DURATION;

    if (totalDuration <= 60 || remainder <= 15) {
      slotsNeeded = Math.round(totalDuration / SLOT_DURATION);
    } else {
      slotsNeeded = Math.ceil(totalDuration / SLOT_DURATION);
    }

    if (!slotsNeeded) {
      throw new BadRequestException(
        'Something went wrong, Please double check selected services',
      );
    }

    for (let i = 0; i <= timeslots.length - slotsNeeded; i += slotsNeeded) {
      const chunk = slice(timeslots, i, i + slotsNeeded);

      const allSlotsAvailable = every(
        chunk,
        (slot) => slot.status === SlotAvailabilityEnum.Available,
      );

      if (allSlotsAvailable) {
        const processedChunk = map(chunk, (slot) =>
          pick(slot, ['startTime', 'endTime', 'date']),
        );

        const firstSlot = processedChunk[0];
        const date = firstSlot.date.toString();
        const lastSlot = processedChunk[processedChunk.length - 1];

        groupedSlots[date] = uniqBy(
          concat(isEmpty(groupedSlots[date]) ? [] : groupedSlots[date], [
            {
              startTime: utc(firstSlot.startTime, 'HH:mm:ss').format('HH:mm'),
              endTime: utc(lastSlot.endTime, 'HH:mm:ss').format('HH:mm'),
            },
          ]),
          (slot) => `${slot.startTime}-${slot.endTime}`,
        );
      }
    }

    return groupedSlots;
  }

  private async getTimeSlots(barberId: UUID) {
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
      .orderBy('ts.date', 'ASC')
      .addOrderBy('ts.startTime', 'ASC')
      .getMany();
  }
}
