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
import { UUID } from '@common/types/uuid.type';
import { BookingStatusEnum } from '@common/enums/booking-status.enum';
import { isNil } from 'lodash';
import { Collection } from '@common/helpers/collection';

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

    if (!services) {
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

  async getOrderHistoryForUser(
    userId: UUID,
    status: BookingStatusEnum,
    limit: number,
    offset: number,
  ) {
    const bookings = await this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.branch', 'branch')
      .leftJoinAndSelect('booking.barber', 'barber')
      .leftJoinAndSelect('booking.services', 'services')
      .leftJoinAndSelect('booking.shop', 'shop')
      .leftJoinAndSelect('booking.timeSlots', 'timeslots')
      .where('booking.user_id = :userId', { userId })
      .andWhere(
        isNil(status)
          ? 'booking.status IN (:...statuses)'
          : 'booking.status = :status',
        {
          statuses: Object.values(BookingStatusEnum),
          status,
        },
      )
      .take(limit)
      .skip(offset)
      .addOrderBy('booking.bookingDate', 'DESC')
      .getMany();

    if (!bookings.length) {
      return [];
    }

    return bookings.map((booking) =>
      Collection.from(booking)
        .without([
          'deletedAt',
          'isConfirmed',
          'branch.deletedAt',
          'branch.longitude',
          'branch.latitude',
          'branch.thumbnailUrl',
          'branch.phoneNumber',
          'branch.countryCode',
          'barber.deletedAt',
          'barber.experience_years',
          'barber.available',
          'services.averageDuration',
          'services.deletedAt',
          'timeSlots.deletedAt',
          'timeSlots.status',
          'timeSlots.date',
          'shop.description',
          'shop.category',
          'shop.rate',
          'shop.deletedAt',
        ])
        .fold(),
    );
  }
}
