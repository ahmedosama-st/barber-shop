import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { IsNull, LessThan, Not, Repository } from 'typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { QUEUES } from '@common/constants';
import dayjs from 'dayjs';
import { LoggerService } from '@common/logger.service';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import { SlotAvailabilityEnum } from '@modules/booking/enums/slot-availability.enum';

@Injectable()
export class TimeSlotService {
  constructor(
    @InjectRepository(TimeSlotEntity)
    private readonly timeslotRepository: Repository<TimeSlotEntity>,
    @InjectRepository(BarberEntity)
    private readonly barberRepository: Repository<BarberEntity>,
    @InjectQueue(QUEUES.barbers) private readonly barberQueue: Queue,
    private readonly logger: LoggerService,
  ) {}
  @Cron(CronExpression.EVERY_DAY_AT_5AM)
  async generateTimeSlots(
    barber?: Partial<BarberEntity>,
    days: number = 7,
    from: Date = dayjs().toDate(),
  ) {
    if (barber) {
      await this.barberQueue.add('createBarberTimeslots', {
        barbers: [barber],
        days,
        from,
      });
      return;
    }

    // Original batch processing logic for all barbers
    const BATCH_SIZE = 1000;
    let offset = 0;
    let barbersBatch: BarberEntity[];

    do {
      barbersBatch = await this.barberRepository.find({
        where: { available: true },
        relations: ['workingHours', 'workingHoursExclusions'],
        take: BATCH_SIZE,
        skip: offset,
      });

      if (barbersBatch.length > 0) {
        await this.barberQueue.add('createBarberTimeslots', {
          barbers: barbersBatch,
          days,
          from,
        });
      }

      offset += BATCH_SIZE;
    } while (barbersBatch.length === BATCH_SIZE);
  }
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async removeExpiredTimeslots() {
    await this.timeslotRepository.softDelete({
      date: LessThan(dayjs().subtract(1, 'day').toDate()),
    });

    await this.timeslotRepository.update(
      {
        deletedAt: Not(IsNull()),
      },
      { status: SlotAvailabilityEnum.Closed },
    );
  }
}
