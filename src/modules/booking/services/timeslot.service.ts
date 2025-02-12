import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import * as moment from 'moment';
import { InjectRepository } from '@nestjs/typeorm';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { FindManyOptions, LessThan, Repository } from 'typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { SlotAvailabilityEnum } from '@common/enums/slot-availability.enum';
import { DaysEnum } from '@common/enums/days.enum';
import { TimeslotMapper } from '@modules/booking/mappers/timeslot.mapper';
import { TimeSlotDto } from '@modules/booking/dtos/time-slot.dto';
import { SLOT_DURATION } from '@common/constants';

@Injectable()
export class TimeSlotService {
  constructor(
    @InjectRepository(TimeSlotEntity)
    private readonly timeslotRepository: Repository<TimeSlotEntity>,
    @InjectRepository(BarberEntity)
    private readonly barberRepository: Repository<BarberEntity>,
    private readonly timeslotMapper: TimeslotMapper,
  ) {}
  @Cron('0 04 */14 * *')
  async generateTimeSlots(days: number = 30, from?: Date) {
    const barbers = await this.barberRepository.find({
      relations: ['workingHours', 'workingHoursExclusions'],
    }); // Fetch all barbers
    const timeslots: TimeSlotEntity[] = [];
    const dayMapping = {
      0: DaysEnum.SUNDAY,
      1: DaysEnum.MONDAY,
      2: DaysEnum.TUESDAY,
      3: DaysEnum.WEDNESDAY,
      4: DaysEnum.THURSDAY,
      5: DaysEnum.FRIDAY,
      6: DaysEnum.SATURDAY,
    };

    for (const barber of barbers) {
      const workingHours = barber.workingHours;
      const futureDates = this.getNextNDays(days, from);

      for (const date of futureDates) {
        const dayAvailable = workingHours.find(
          (wh) => wh.day === dayMapping[date.day()],
        );

        if (!dayAvailable) {
          continue;
        }
        const currentTime = moment(
          `${date.format('YYYY-MM-DD')} ${dayAvailable.startTime}`,
          'YYYY-MM-DD HH:mm',
        );
        const endTime = moment(
          `${date.format('YYYY-MM-DD')} ${dayAvailable.endTime}`,
          'YYYY-MM-DD HH:mm',
        );

        while (currentTime.isBefore(endTime)) {
          const isOut =
            !barber.available ||
            barber.workingHoursExclusions.some((whe) => {
              return (
                moment(whe.from).isSameOrBefore(currentTime) &&
                moment(whe.to).isSameOrAfter(currentTime)
              );
            });

          if (isOut) {
            currentTime.add(SLOT_DURATION, 'minutes');
            continue;
          }

          timeslots.push(
            this.timeslotRepository.create({
              barber,
              date: date.toDate(),
              startTime: currentTime.format('HH:mm'),
              endTime: currentTime
                .clone()
                .add(SLOT_DURATION, 'minutes')
                .format('HH:mm'),
              status: SlotAvailabilityEnum.Available,
            }),
          );

          currentTime.add(SLOT_DURATION, 'minutes');
        }
      }

      await this.timeslotRepository.save(timeslots);
    }
  }

  @Cron('0 04 */14 * *')
  async removeExpiredTimeslots() {
    const expiredSlots = await this.timeslotRepository.find({
      where: {
        date: LessThan(new Date()),
        startTime: LessThan(moment().format('HH:mm')),
      },
    });

    await this.timeslotRepository.remove(expiredSlots);
  }

  async findBy(query: FindManyOptions): Promise<TimeSlotDto[]> {
    const entities = await this.timeslotRepository.find(query);

    return entities.map(
      this.timeslotMapper.entityToDto.bind(this.timeslotMapper),
    );
  }

  private getNextNDays(days: number, from?: Date): moment.Moment[] {
    const dates = [];
    const today = moment(from);
    for (let i = 0; i < days; i++) {
      dates.push(today.clone().add(i, 'days'));
    }
    return dates;
  }
}
