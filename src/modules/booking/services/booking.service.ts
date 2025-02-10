import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateBookingRequest } from '@modules/booking/requests/create-booking.request';
import { In, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { BookingMapper } from '@modules/booking/mappers/booking.mapper';
import { BarberService } from '@modules/barber/services/barber.service';
import { BranchService } from '@modules/branch/services/branch.service';
import { UserService } from '@modules/user/services/user.service';
import { ShopService } from '@modules/shop/services/shop.service';
import { TimeSlotService } from '@modules/booking/services/timeslot.service';
import { ServiceService } from '@modules/service/services/service.service';

@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(BookingEntity)
    private readonly bookingRepository: Repository<BookingEntity>,
    private readonly bookingMapper: BookingMapper,
    private readonly barberService: BarberService,
    private readonly userService: UserService,
    private readonly shopService: ShopService,
    private readonly branchService: BranchService,
    private readonly timeslotService: TimeSlotService,
    private readonly serviceService: ServiceService,
  ) {}
  async createBooking(createBookingRequest: CreateBookingRequest) {
    const { userId, barberId, shopId, branchId, timeslot } =
      createBookingRequest;

    const booking = await this.bookingRepository.findOne({
      where: {
        bookingDate: timeslot.date,
        barber: { id: barberId },
        branch: { id: branchId },
        user: { id: userId },
      },
    });

    if (booking) {
      throw new BadRequestException('Booking already exists');
    }

    const barber = await this.barberService.findById(barberId);
    const shop = await this.shopService.findById(shopId);
    const branch = await this.branchService.findById(branchId, userId);
    const user = await this.userService.findById(userId);
    const timeslots = await this.timeslotService.findBy({
      where: {
        barber: { id: barberId },
        date: timeslot.date,
        startTime: MoreThanOrEqual(timeslot.startTime),
        endTime: LessThanOrEqual(timeslot.endTime),
      },
      relations: ['barber'],
    });

    if (!timeslots.length) {
      throw new NotFoundException('Timeslot not available');
    }

    const services = await this.serviceService.findBy({
      where: {
        id: In(createBookingRequest.serviceIds),
      },
    });

    if (services.length !== createBookingRequest.serviceIds.length) {
      throw new NotFoundException('Service not found');
    }

    const entity = this.bookingMapper.dtoToEntity({
      ...createBookingRequest,
      user,
      barber,
      shop,
      branch,
      timeslots,
      services,
    });

    await this.bookingRepository.save(entity);

    return {
      message: 'Booking created successfully',
    };
  }
}
