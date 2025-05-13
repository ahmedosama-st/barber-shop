import { Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager } from 'typeorm';
import { AnalyticsSummaryDto } from '@modules/analytics/dtos/analytics-summary.dto';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { ReviewEntity } from '@modules/review/entities/review.entity';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {}

  async summary(from: string, to: string): Promise<AnalyticsSummaryDto> {
    const [
      customerMetrics,
      barberPerformance,
      bookingMetrics,
      revenueMetrics,
      servicePopularity,
      ratingMetrics,
      operationalEfficiency,
    ] = await Promise.all([
      this.getCustomerMetrics(from, to),
      this.getBarberPerformance(),
      this.getBookingMetrics(from, to),
      this.getRevenueMetrics(),
      this.getServicePopularity(),
      this.getRatingMetrics(),
      this.getOperationalEfficiency(),
    ]);

    return {
      ...customerMetrics,
      ...barberPerformance,
      ...bookingMetrics,
      ...revenueMetrics,
      topServices: servicePopularity,
      ...ratingMetrics,
      ...operationalEfficiency,
    };
  }

  private async getCustomerMetrics(from: string, to: string) {
    const [totalCustomers, totalBarbers, totalOwners, totalManagers] =
      await Promise.all([
        this.countUsersByRole('Customer'),
        this.countUsersByRole('Barber'),
        this.countUsersByRole('Owner'),
        this.countUsersByRole('Manager'),
      ]);

    const newCustomersInPeriod = await this.entityManager
      .getRepository(UserEntity)
      .createQueryBuilder('user')
      .where('user.role = :role', { role: 'Customer' })
      .andWhere('user.created_at BETWEEN :from AND :to', { from, to })
      .getCount();

    const activeCustomersInPeriod = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .select('COUNT(DISTINCT booking.user_id)', 'count')
      .where('booking.status IN (:...statuses)', {
        statuses: ['Confirmed', 'Completed'],
      })
      .andWhere('booking.booking_date > :date', { date: from })
      .getRawOne()
      .then((res) => res.count);

    return {
      totalCustomers,
      totalBarbers,
      totalOwners,
      totalManagers,
      newCustomersInPeriod,
      activeCustomersInPeriod,
    };
  }

  private async getBarberPerformance() {
    const barberStats = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .innerJoin('booking.barber', 'barber')
      .select('barber.id', 'barberId')
      .addSelect(
        "COUNT(CASE WHEN booking.status = 'Completed' THEN 1 END)",
        'completed',
      )
      .addSelect(
        "COUNT(CASE WHEN booking.status = 'Cancelled' THEN 1 END)",
        'cancelled',
      )
      .groupBy('barber.id')
      .getRawMany();

    const topBarberByRevenue = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .innerJoin('booking.barber', 'barber')
      .select(['barber.id', 'SUM(booking.total_amount) as revenue'])
      .where('booking.status IN (:...statuses)', {
        statuses: ['Confirmed', 'Completed'],
      })
      .groupBy('barber.id')
      .orderBy('revenue', 'DESC')
      .limit(1)
      .getRawOne();

    return { barberStats, topBarberByRevenue };
  }

  private async getBookingMetrics(from: string, to: string) {
    const [
      totalBookings,
      completedBookings,
      cancelledBookings,
      userCancelledBookings,
      barberCancelledBookings,
    ] = await Promise.all([
      this.entityManager.getRepository(BookingEntity).count(),
      this.entityManager
        .getRepository(BookingEntity)
        .createQueryBuilder('booking')
        .where('booking.status = :status', { status: 'Completed' })
        .andWhere('booking.booking_date BETWEEN :from AND :to', { from, to })
        .getCount(),
      this.entityManager
        .getRepository(BookingEntity)
        .createQueryBuilder('booking')
        .where('booking.status = :status', { status: 'Cancelled' })
        .andWhere('booking.booking_date BETWEEN :from AND :to', { from, to })
        .getCount(),
      this.entityManager
        .getRepository(UserEntity)
        .createQueryBuilder('user')
        .innerJoinAndSelect(
          'user.bookings',
          'booking',
          'booking.cancelled_by = user.id',
        )
        .where('user.role = :role', { role: 'Customer' })
        .andWhere('booking.status = :status', { status: 'Cancelled' })
        .andWhere('booking.booking_date BETWEEN :from AND :to', { from, to })
        .getCount(),
      this.entityManager
        .getRepository(BarberEntity)
        .createQueryBuilder('barber')
        .innerJoinAndSelect(
          'barber.bookings',
          'booking',
          'booking.cancelled_by = barber.id',
        )
        .where('booking.status = :status', { status: 'Cancelled' })
        .andWhere('booking.booking_date BETWEEN :from AND :to', { from, to })
        .getCount(),
    ]);

    return {
      totalBookings,
      completedBookings,
      cancelledBookings,
      userCancelledBookings,
      barberCancelledBookings,
    };
  }

  private async getRevenueMetrics() {
    const grossRevenue = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .where('booking.status IN (:...statuses)', {
        statuses: ['Confirmed', 'Completed'],
      })
      .select('SUM(booking.total_amount)', 'gross_revenue')
      .getRawOne()
      .then((res) => Number(res.gross_revenue || 0));

    const revenueByService = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .innerJoin('booking.services', 'service')
      .where('booking.status IN (:...statuses)', {
        statuses: ['Confirmed', 'Completed'],
      })
      .select(['service.name', 'SUM(booking.total_amount) AS amount'])
      .groupBy('service.name')
      .getRawMany();

    const averageOrderValue = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .where('booking.status IN (:...statuses)', {
        statuses: ['Confirmed', 'Completed'],
      })
      .select('AVG(booking.total_amount)', 'avg')
      .getRawOne()
      .then((res) => Number(res.avg || 0));

    return { grossRevenue, revenueByService, averageOrderValue };
  }

  private async getServicePopularity() {
    return this.entityManager.query(`
      SELECT s.name, COUNT(bs.service_id) AS count
      FROM booking_services bs
      JOIN services s ON s.id = bs.service_id
      JOIN bookings b ON b.id = bs.booking_id
      WHERE b.status IN ('Confirmed', 'Completed')
      GROUP BY s.name
      ORDER BY count DESC;
    `);
  }

  private async getRatingMetrics() {
    const averageRating = await this.entityManager
      .getRepository(ReviewEntity)
      .createQueryBuilder('review')
      .where('review.status = :status', { status: 'Filled' })
      .select('AVG(review.barber_rating)', 'averageRating')
      .getRawOne()
      .then((res) => Number(res.averageRating || 0));

    const totalReviews = await this.entityManager
      .getRepository(ReviewEntity)
      .createQueryBuilder('review')
      .where('review.status = :status', { status: 'Filled' })
      .getCount();

    const ratingDistribution = await this.entityManager
      .getRepository(ReviewEntity)
      .createQueryBuilder('review')
      .where('review.status = :status', { status: 'Filled' })
      .select([
        "CASE WHEN review.barber_rating >= 4 THEN 'positive' WHEN review.barber_rating >= 3 THEN 'neutral' ELSE 'negative' END",
        'COUNT(*) AS count',
      ])
      .groupBy(
        "CASE WHEN review.barber_rating >= 4 THEN 'positive' WHEN review.barber_rating >= 3 THEN 'neutral' ELSE 'negative' END",
      )
      .getRawMany();

    return { averageRating, totalReviews, ratingDistribution };
  }

  private async getOperationalEfficiency() {
    const avgLeadTimeDays = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .where('booking.status IN (:...statuses)', {
        statuses: ['Confirmed', 'Completed'],
      })
      .andWhere('booking.booking_date IS NOT NULL')
      .select(
        `AVG(EXTRACT(DAY FROM (booking.booking_date - booking.created_at)))`,
        'avg_lead_days',
      )
      .getRawOne()
      .then((res) => Number(res.avg_lead_days || 0));

    const peakHours = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .where('booking.status IN (:...statuses)', {
        statuses: ['Confirmed', 'Completed'],
      })
      .select([
        "TO_CHAR(booking.booking_date, 'HH24:MI') AS hour",
        'COUNT(*) AS count',
      ])
      .groupBy("TO_CHAR(booking.booking_date, 'HH24:MI')")
      .orderBy('count', 'DESC')
      .limit(5)
      .getRawMany();

    const [totalSlots, bookedSlots] = await Promise.all([
      this.entityManager.getRepository(TimeSlotEntity).count(),
      this.entityManager
        .getRepository(TimeSlotEntity)
        .createQueryBuilder('slot')
        .where('slot.status = :status', { status: 'Booked' })
        .getCount(),
    ]);

    const utilizationRate = Number(
      ((bookedSlots / totalSlots) * 100).toFixed(2),
    );

    return {
      avgLeadTimeDays,
      peakHours,
      utilizationRate,
    };
  }

  private countUsersByRole(role: string): Promise<number> {
    return this.entityManager
      .getRepository(UserEntity)
      .createQueryBuilder('user')
      .where('user.role = :role', { role })
      .getCount();
  }
}
