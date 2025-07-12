import { Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager, SelectQueryBuilder } from 'typeorm';
import { AnalyticsSummaryDto } from '@modules/analytics/dtos/analytics-summary.dto';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { ReviewEntity } from '@modules/review/entities/review.entity';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { UUID } from '@common/types/uuid.type';
import { DateRangeQuery } from '@common/requests/date-range.query';
import dayjs from 'dayjs';
import { BarberPerformanceResponse } from '@modules/analytics/responses/barber-performance.response';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {}

  async summary(from: string, to: string): Promise<AnalyticsSummaryDto> {
    const [
      customerMetrics,
      barberPerformanceData,
      bookingMetrics,
      revenueMetrics,
      servicePopularity,
      ratingMetrics,
      operationalEfficiency,
    ] = await Promise.all([
      this.getCustomerMetrics(from, to),
      this.getBarberPerformance(undefined, from, to),
      this.getBookingMetrics(from, to),
      this.getRevenueMetrics(),
      this.getServicePopularity(),
      this.getRatingMetrics(),
      this.getOperationalEfficiency(),
    ]);

    // Convert barberPerformanceData to the format expected by AnalyticsSummaryDto
    const barberStats = Array.isArray(barberPerformanceData)
      ? barberPerformanceData.map((barber) => ({
          barberId: barber.barberId,
          completed: barber.bookings.completed,
          cancelled: barber.bookings.cancelled,
        }))
      : [];

    // Find the top barber by revenue
    let topBarberByRevenue = { barberId: '', revenue: 0 };
    if (
      Array.isArray(barberPerformanceData) &&
      barberPerformanceData.length > 0
    ) {
      const topBarber = barberPerformanceData.reduce(
        (max, barber) => (barber.revenue > max.revenue ? barber : max),
        barberPerformanceData[0],
      );
      topBarberByRevenue = {
        barberId: topBarber.barberId,
        revenue: topBarber.revenue,
      };
    }

    return {
      ...customerMetrics,
      barberStats,
      topBarberByRevenue,
      ...bookingMetrics,
      ...revenueMetrics,
      topServices: servicePopularity,
      ...ratingMetrics,
      ...operationalEfficiency,
    };
  }

  barberAnalytics(barberId: UUID, getBarberAnalyticsRequest: DateRangeQuery) {
    const { from, to } = getBarberAnalyticsRequest;
    return this.getBarberPerformance(
      barberId,
      dayjs(from).toDate().toDateString(),
      dayjs(to).toDate().toDateString(),
    );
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

  private async getBarberPerformance(
    barberId?: UUID,
    from?: string,
    to?: string,
  ): Promise<BarberPerformanceResponse> {
    const applyDateFilter = (query: SelectQueryBuilder<any>) => {
      if (from && to) {
        query.andWhere('booking.booking_date BETWEEN :from AND :to', {
          from,
          to,
        });
      }
      return query;
    };

    const applyBarberFilter = (query: SelectQueryBuilder<any>) => {
      if (barberId) {
        query.andWhere('barber.id = :barberId', { barberId });
      }
      return query;
    };

    const getBookingStatistics = async () => {
      const query = this.entityManager
        .getRepository(BookingEntity)
        .createQueryBuilder('booking')
        .where('booking.status != :status', { status: 'Pending' })
        .innerJoin('booking.barber', 'barber')
        .innerJoin('barber.user', 'user')
        .select([
          'barber.id AS "barberId"',
          'user.username AS "barberName"',
          'COUNT(booking.id) AS "totalBookings"',
          "COUNT(CASE WHEN booking.status = 'Completed' THEN 1 END) AS completed",
          "COUNT(CASE WHEN booking.status = 'Cancelled' THEN 1 END) AS cancelled",
        ])
        .groupBy('barber.id, user.username');

      return applyBarberFilter(applyDateFilter(query)).getRawMany();
    };

    const getRevenueData = async () => {
      const query = this.entityManager
        .getRepository(BookingEntity)
        .createQueryBuilder('booking')
        .innerJoin('booking.barber', 'barber')
        .select([
          'barber.id AS "barberId"',
          'SUM(booking.total_amount) AS "revenue"',
        ])
        .where('booking.status IN (:...statuses)', {
          statuses: ['Confirmed', 'Completed'],
        })
        .groupBy('barber.id');

      return applyBarberFilter(applyDateFilter(query)).getRawMany();
    };

    const getRatingsData = async () => {
      const query = this.entityManager
        .getRepository(ReviewEntity)
        .createQueryBuilder('review')
        .innerJoin('review.booking', 'booking')
        .innerJoin('booking.barber', 'barber')
        .innerJoin('barber.user', 'user')
        .select([
          'barber.id AS "barberId"',
          'user.username AS "barberName"',
          'AVG(review.barber_rating) AS "averageRating"',
          'MAX(review.barber_rating) AS "topRating"',
          'COUNT(review.id) AS "totalReviews"',
        ])
        .where('review.status = :status', { status: 'Filled' })
        .groupBy('barber.id, user.username');

      return applyBarberFilter(applyDateFilter(query)).getRawMany();
    };

    const getTopServices = async () => {
      const query = this.entityManager
        .createQueryBuilder()
        .select([
          'barber.id AS "barberId"',
          'service.name AS "serviceName"',
          'COUNT(booking_services.service_id) AS "count"',
        ])
        .from('booking_services', 'booking_services')
        .innerJoin(
          'services',
          'service',
          'service.id = booking_services.service_id',
        )
        .innerJoin(
          'bookings',
          'booking',
          'booking.id = booking_services.booking_id',
        )
        .innerJoin('barbers', 'barber', 'barber.id = booking.barber_id')
        .innerJoin('users', 'user', 'user.id = barber.user_id')
        .where('booking.status IN (:...statuses)', {
          statuses: ['Confirmed', 'Completed'],
        })
        .groupBy('barber.id, service.name')
        .orderBy('barber.id', 'DESC')
        .orderBy('count', 'ASC');

      if (from && to) {
        query.andWhere('booking.booking_date BETWEEN :from AND :to', {
          from,
          to,
        });
      }
      if (barberId) {
        query.andWhere('booking.barber_id = :barberId', { barberId });
      }

      const results = await query.getRawMany();

      const topServices = {};
      results.forEach((service) => {
        if (
          !topServices[service.barberId] ||
          topServices[service.barberId].count < service.count
        ) {
          topServices[service.barberId] = {
            serviceName: service.serviceName,
            count: service.count,
          };
        }
      });
      return topServices;
    };

    const [bookingStats, revenueData, ratingsData, topServices] =
      await Promise.all([
        getBookingStatistics(),
        getRevenueData(),
        getRatingsData(),
        getTopServices(),
      ]);

    const result = bookingStats.map((stat) => {
      const barberId = stat.barberId;
      const revenue =
        revenueData.find((r) => r.barberId === barberId)?.revenue || 0;
      const ratings = ratingsData.find((r) => r.barberId === barberId) || {
        averageRating: 0,
        topRating: 0,
        totalReviews: 0,
      };
      const topService = topServices[barberId] || {
        serviceName: 'None',
        count: 0,
      };

      const completed = parseInt(stat.completed) || 0;
      const cancelled = parseInt(stat.cancelled) || 0;
      const completedToCancelledRatio =
        cancelled > 0
          ? (completed / cancelled).toFixed(2)
          : completed > 0
            ? '∞'
            : '0';

      return {
        barberId: barberId,
        barberName: stat.barberName,
        bookings: {
          total: parseInt(stat.totalBookings) || 0,
          completed: completed,
          cancelled: cancelled,
          completedToCancelledRatio: completedToCancelledRatio,
        },
        revenue: parseFloat(revenue) || 0,
        ratings: {
          average: parseFloat(ratings.averageRating) || 0,
          top: parseFloat(ratings.topRating) || 0,
          totalReviews: parseInt(ratings.totalReviews) || 0,
        },
        topService: {
          name: topService.serviceName,
          count: parseInt(topService.count) || 0,
        },
      };
    });

    return barberId ? result[0] || null : result;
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
