import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import * as moment from 'moment';
import { InjectRepository } from '@nestjs/typeorm';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { Repository } from 'typeorm';
import { BarberEntity } from '@modules/user/entities/barber.entity';
import { SlotAvailabilityEnum } from '@common/enums/slot-availability.enum';

@Injectable()
export class TimeSlotService {
  constructor(
    @InjectRepository(TimeSlotEntity)
    private readonly timeslotRepository: Repository<TimeSlotEntity>,
    @InjectRepository(BarberEntity)
    private readonly barberRepository: Repository<BarberEntity>,
  ) {}

  // Scheduled job to generate time slots
  @Cron(CronExpression.EVERY_10_SECONDS) // Run at midnight daily
  async generateTimeSlots() {
    console.log('=>(timeslot.service.ts:23) Started generating');
    const barbers = await this.barberRepository.find(); // Fetch all barbers
    console.log('=>(timeslot.service.ts:24) barbers', barbers);
    const timeslots: TimeSlotEntity[] = [];

    for (const barber of barbers) {
      const futureDates = this.getNextNDays(7); // Generate slots for 30 days

      for (const date of futureDates) {
        const currentTime = moment(
          `${date.format('YYYY-MM-DD')} 09:00`,
          'YYYY-MM-DD HH:mm',
        );
        const endTime = moment(
          `${date.format('YYYY-MM-DD')} 17:00`,
          'YYYY-MM-DD HH:mm',
        );

        while (currentTime.isBefore(endTime)) {
          // Create the time slot
          timeslots.push(
            this.timeslotRepository.create({
              barber,
              date: date.toDate(),
              startTime: currentTime.format('HH:mm'),
              endTime: currentTime.clone().add(30, 'minutes').format('HH:mm'),
              status: SlotAvailabilityEnum.Available,
            }),
          );

          // Move to the next slot
          currentTime.add(30, 'minutes');
        }
      }

      // Save all the generated slots
      await this.timeslotRepository.save(timeslots);
    }
  }

  // Utility to get the next N days as Moment.js objects
  private getNextNDays(days: number): moment.Moment[] {
    const dates = [];
    const today = moment();
    for (let i = 0; i < days; i++) {
      dates.push(today.clone().add(i, 'days'));
    }
    return dates;
  }
}
