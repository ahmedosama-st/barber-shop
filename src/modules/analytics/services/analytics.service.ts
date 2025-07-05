import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager } from 'typeorm';
import { AnalyticsSummaryDto } from '@modules/analytics/dtos/analytics-summary.dto';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { ReviewEntity } from '@modules/review/entities/review.entity';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { UUID } from '@common/types/uuid.type';
import { DateRangeQuery } from '@common/requests/date-range.query';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { SettingsService } from '@modules/settings/services/settings.service';
import { InvoiceBreakdownResponse } from '@modules/analytics/responses/invoice-breakdown.response';
import { PassThrough } from 'stream';
import { PdfService } from '@common/pdf.service';
import dayjs from 'dayjs';
import { PointsTransactionsEntity } from '@modules/points/entities/points-transactions.entity';
import { PointsTransactionEnum } from '@modules/points/enums/points-transaction.enum';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
    private readonly settingsService: SettingsService,
    private readonly pdfService: PdfService,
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
    const barberStats = barberPerformanceData.map((barber) => ({
      barberId: barber.barberId,
      completed: barber.bookings.completed,
      cancelled: barber.bookings.cancelled,
    }));

    // Find the top barber by revenue
    let topBarberByRevenue = { barberId: '', revenue: 0 };
    if (barberPerformanceData.length > 0) {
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

  branchFinance(branchId: UUID, getBranchFinanceRequest: DateRangeQuery) {
    const { from, to } = getBranchFinanceRequest;

    return this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .innerJoin('booking.branch', 'branch')
      .where('branch.id = :branchId', { branchId })
      .andWhere('booking.booking_date BETWEEN :from AND :to', { from, to })
      .select([
        'SUM(booking.total_amount) AS totalRevenue',
        'COUNT(booking.id) AS totalBookings',
        'COUNT(CASE WHEN booking.status = :status THEN 1 END) AS completedBookings',
        'COUNT(CASE WHEN booking.status = :status THEN 1 END) AS cancelledBookings',
      ])
      .setParameters({
        status: 'Completed',
      })
      .getOne();
  }

  async exportInvoiceBreakdownToPdf(
    data: InvoiceBreakdownResponse,
  ): Promise<PassThrough> {
    return await this.pdfService.exportInvoiceBreakdownToPdf(data);
  }

  async calculateInvoiceBreakdown(
    branchId: UUID,
    dateRange: DateRangeQuery,
  ): Promise<InvoiceBreakdownResponse> {
    const branch = await this.entityManager
      .getRepository(BranchEntity)
      .createQueryBuilder('branch')
      .leftJoinAndSelect('branch.shop', 'shop')
      .innerJoinAndSelect('branch.bookings', 'booking')
      .leftJoinAndSelect('booking.audit', 'audit')
      .where('branch.id = :branchId AND branch.isActive = true', { branchId })
      .andWhere('booking.bookingDate BETWEEN :from AND :to', {
        from: dateRange.from,
        to: dateRange.to,
      })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: ['Completed', 'Confirmed'],
      })
      .andWhere('audit.invoiceId IS NOT NULL AND audit.branch = :branchId', {
        branchId,
      })
      .getOne();

    if (!branch) {
      throw new NotFoundException(
        `Branch may not exist or it hasn't had bookings in the last two weeks`,
      );
    }

    const myFatoorahFee =
      await this.settingsService.getSettingsByKey('myFatoorahFee');
    const transferFee =
      await this.settingsService.getSettingsByKey('transferFee');
    const commissionRateDecimal = branch.commission / 100;

    // Group bookings by two-week intervals for invoices
    const twoWeekIntervals: { [key: string]: BookingEntity[] } = {};
    const startDate = new Date(dateRange.from);
    const endDate = new Date(dateRange.to);

    // Initialize two-week intervals
    const currentInterval = new Date(startDate);
    while (currentInterval < endDate) {
      const intervalEnd = new Date(currentInterval);
      intervalEnd.setDate(intervalEnd.getDate() + 13); // 14 days inclusive
      const intervalKey = currentInterval.toISOString().split('T')[0];
      twoWeekIntervals[intervalKey] = [];
      currentInterval.setDate(currentInterval.getDate() + 14);
    }

    // Group bookings into their respective intervals
    branch.bookings.forEach((booking) => {
      const bookingDate = new Date(booking.bookingDate);
      for (const [intervalStart, bookings] of Object.entries(
        twoWeekIntervals,
      )) {
        const intervalEnd = new Date(intervalStart);
        intervalEnd.setDate(intervalEnd.getDate() + 13);

        if (
          bookingDate >= new Date(intervalStart) &&
          bookingDate <= intervalEnd
        ) {
          bookings.push(booking);
          break;
        }
      }
    });

    // Get all booking IDs to fetch discounts
    const bookingIds = branch.bookings.map((booking) => booking.id);

    // Fetch discounts for all bookings in one query
    const discounts = await this.entityManager
      .getRepository(PointsTransactionsEntity)
      .createQueryBuilder('pointsTransaction')
      .select('pointsTransaction.booking', 'bookingId')
      .addSelect('ABS(pointsTransaction.pointsChange)', 'discount')
      .where('pointsTransaction.booking IN (:...bookingIds)', { bookingIds })
      .andWhere('pointsTransaction.type = :type', {
        type: PointsTransactionEnum.Withdrawn,
      })
      .getRawMany();

    const rate = parseFloat(
      await this.settingsService.getSettingsByKey(
        'pointsToMoneyConversionRate',
      ),
    );

    // Create a map of booking ID to discount amount for easy lookup
    const discountMap = new Map<string, number>();
    discounts.forEach((discount) => {
      discountMap.set(
        discount.bookingId,
        parseFloat(discount.discount) * rate || 0,
      );
    });

    // Calculate invoices for each interval
    const intervalInvoices: { [key: string]: any[] } = {};
    for (const [intervalStart, bookings] of Object.entries(twoWeekIntervals)) {
      if (bookings.length > 0) {
        // Calculate interval period
        const intervalEnd = new Date(intervalStart);
        intervalEnd.setDate(intervalEnd.getDate() + 13);
        const fromDate = new Date(intervalStart).toISOString().split('T')[0];
        const toDate = intervalEnd.toISOString().split('T')[0];

        intervalInvoices[intervalStart] = bookings.map((booking) => {
          const discount = discountMap.get(booking.id) || 0;
          const bookingAmount = booking.totalAmount + discount;
          const ourCommission = bookingAmount * commissionRateDecimal;
          const ourCommissionAfterDiscount = Math.max(
            0,
            ourCommission - discount,
          );
          const vatOnOurCommission = ourCommissionAfterDiscount * 0.15;
          const vatOnTransferFee = transferFee * 0.15;
          const totalVAT = bookingAmount * 0.15;
          const vatOnMerchant = totalVAT - vatOnOurCommission;
          const ourNetCommission =
            ourCommissionAfterDiscount - vatOnOurCommission;
          const netMerchantAmount =
            bookingAmount -
            (ourCommissionAfterDiscount + vatOnMerchant) -
            (myFatoorahFee + transferFee + vatOnTransferFee);

          return {
            invoiceTotal: bookingAmount,
            invoiceId: booking.audit?.invoiceId || booking.id,
            ourCommission: ourCommissionAfterDiscount, // Use commission after discount
            vatOnOurCommission,
            ourNetCommission,
            totalVAT,
            vatOnMerchant,
            myFatoorahFee,
            transferFee,
            netMerchantAmount,
            discount,
            timePeriod: {
              from: fromDate,
              to: toDate,
            },
            taxNumber: branch.taxNumber,
          };
        });
      }
    }

    // Calculate totals for the entire period
    const allInvoices = Object.values(intervalInvoices).flat();

    const branchTotalIncome = branch.bookings.reduce(
      (sum, booking) => sum + booking.totalAmount,
      0,
    );

    const aggregatedTotals = this.getAggregatedTotals(allInvoices);

    // Create the final response with invoices split by intervals and single totals
    return {
      invoices: intervalInvoices,
      branchTotalIncome,
      ...aggregatedTotals,
      taxNumber: branch.taxNumber,
      timePeriod: {
        from: dateRange.from,
        to: dateRange.to,
      },
      shopName: branch.shop?.name,
      dateIssued: dayjs().format('YYYY-MM-DD'),
      invoiceNumber: `INV-${dayjs().format('YYYYMMDDHHmmss')}`,
    };
  }

  private getAggregatedTotals(allInvoices: FlatArray<any[][], 1>[]) {
    return allInvoices.reduce(
      (acc, invoice) => {
        acc.totalVAT += invoice.totalVAT;
        acc.branchTotalVAT += invoice.vatOnMerchant;
        acc.ourTotalShare += invoice.ourNetCommission;
        acc.totalPaymentGatewayFees +=
          invoice.myFatoorahFee + invoice.transferFee;
        acc.branchTotalEarnings += invoice.netMerchantAmount;
        acc.totalDiscounts += invoice.discount;
        return acc;
      },
      {
        totalVAT: 0,
        branchTotalVAT: 0,
        ourTotalShare: 0,
        totalPaymentGatewayFees: 0,
        branchTotalEarnings: 0,
        totalDiscounts: 0,
      },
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
  ) {
    // Base query conditions for date range and barber ID
    const dateRangeCondition = from && to ? { from, to } : {};
    const barberCondition = barberId ? { barberId } : {};

    // Get booking statistics (completed, cancelled, total)
    const bookingStatsQuery = this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .innerJoin('booking.barber', 'barber')
      .select('barber.id', 'barberId')
      .addSelect('COUNT(booking.id)', 'totalBookings')
      .addSelect(
        "COUNT(CASE WHEN booking.status = 'Completed' THEN 1 END)",
        'completed',
      )
      .addSelect(
        "COUNT(CASE WHEN booking.status = 'Cancelled' THEN 1 END)",
        'cancelled',
      );

    // Apply date range filter if provided
    if (from && to) {
      bookingStatsQuery.andWhere(
        'booking.booking_date BETWEEN :from AND :to',
        dateRangeCondition,
      );
    }

    // Filter by barber ID if provided
    if (barberId) {
      bookingStatsQuery.andWhere('barber.id = :barberId', barberCondition);
    }

    const bookingStats = await bookingStatsQuery
      .groupBy('barber.id')
      .getRawMany();

    // Get revenue information
    const revenueQuery = this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .innerJoin('booking.barber', 'barber')
      .select('barber.id', 'barberId')
      .addSelect('SUM(booking.total_amount)', 'revenue')
      .where('booking.status IN (:...statuses)', {
        statuses: ['Confirmed', 'Completed'],
      });

    // Apply date range filter if provided
    if (from && to) {
      revenueQuery.andWhere(
        'booking.booking_date BETWEEN :from AND :to',
        dateRangeCondition,
      );
    }

    // Filter by barber ID if provided
    if (barberId) {
      revenueQuery.andWhere('barber.id = :barberId', barberCondition);
    }

    const revenueData = await revenueQuery.groupBy('barber.id').getRawMany();

    // Get ratings information
    const ratingsQuery = this.entityManager
      .getRepository(ReviewEntity)
      .createQueryBuilder('review')
      .innerJoin('review.booking', 'booking')
      .innerJoin('booking.barber', 'barber')
      .select('barber.id', 'barberId')
      .addSelect('AVG(review.barber_rating)', 'averageRating')
      .addSelect('MAX(review.barber_rating)', 'topRating')
      .addSelect('COUNT(review.id)', 'totalReviews')
      .where('review.status = :status', { status: 'Filled' });

    // Apply date range filter if provided
    if (from && to) {
      ratingsQuery.andWhere(
        'booking.booking_date BETWEEN :from AND :to',
        dateRangeCondition,
      );
    }

    // Filter by barber ID if provided
    if (barberId) {
      ratingsQuery.andWhere('barber.id = :barberId', barberCondition);
    }

    const ratingsData = await ratingsQuery.groupBy('barber.id').getRawMany();

    // Get top service performed by each barber
    const topServicesQuery = await this.entityManager.query(`
        SELECT b.barber_id AS "barberId",
               s.name      AS "serviceName",
               COUNT(bs.service_id) AS count
        FROM booking_services bs
            JOIN services s
        ON s.id = bs.service_id
            JOIN bookings b ON b.id = bs.booking_id
        WHERE b.status IN ('Confirmed'
            , 'Completed') ${from && to ? `AND b.booking_date BETWEEN '${from}' AND '${to}'` : ''} ${barberId ? `AND b.barber_id = '${barberId}'` : ''}
        GROUP BY b.barber_id, s.name
        ORDER BY b.barber_id, count DESC
    `);

    // Process top services to get only the top service for each barber
    const topServicesByBarber = {};
    topServicesQuery.forEach((service) => {
      if (
        !topServicesByBarber[service.barberId] ||
        topServicesByBarber[service.barberId].count < service.count
      ) {
        topServicesByBarber[service.barberId] = {
          serviceName: service.serviceName,
          count: service.count,
        };
      }
    });

    // Get highest rated booking for each barber
    const highestRatedBookingsQuery = this.entityManager
      .getRepository(ReviewEntity)
      .createQueryBuilder('review')
      .innerJoin('review.booking', 'booking')
      .innerJoin('booking.barber', 'barber')
      .select('barber.id', 'barberId')
      .addSelect('booking.id', 'bookingId')
      .addSelect('review.barber_rating', 'rating')
      .addSelect('booking.booking_date', 'bookingDate')
      .where('review.status = :status', { status: 'Filled' });

    // Apply date range filter if provided
    if (from && to) {
      highestRatedBookingsQuery.andWhere(
        'booking.booking_date BETWEEN :from AND :to',
        dateRangeCondition,
      );
    }

    // Filter by barber ID if provided
    if (barberId) {
      highestRatedBookingsQuery.andWhere(
        'barber.id = :barberId',
        barberCondition,
      );
    }

    const highestRatedBookings = await highestRatedBookingsQuery
      .orderBy('review.barber_rating', 'DESC')
      .addOrderBy('booking.booking_date', 'DESC')
      .getRawMany();

    // Process highest rated bookings to get only the highest rated booking for each barber
    const highestRatedBookingsByBarber = {};
    highestRatedBookings.forEach((booking) => {
      if (
        !highestRatedBookingsByBarber[booking.barberId] ||
        highestRatedBookingsByBarber[booking.barberId].rating < booking.rating
      ) {
        highestRatedBookingsByBarber[booking.barberId] = {
          bookingId: booking.bookingId,
          rating: booking.rating,
          bookingDate: booking.bookingDate,
        };
      }
    });

    // Combine all data into a comprehensive result
    return bookingStats.map((barberStat) => {
      const barberId = barberStat.barberId;
      const revenue =
        revenueData.find((r) => r.barberId === barberId)?.revenue || 0;
      const ratings = ratingsData.find((r) => r.barberId === barberId) || {
        averageRating: 0,
        topRating: 0,
        totalReviews: 0,
      };
      const topService = topServicesByBarber[barberId] || {
        serviceName: 'None',
        count: 0,
      };
      const highestRatedBooking = highestRatedBookingsByBarber[barberId] || {
        bookingId: null,
        rating: 0,
        bookingDate: null,
      };

      return {
        barberId: barberId,
        barberName: barberStat.barberName,
        bookings: {
          total: parseInt(barberStat.totalBookings) || 0,
          completed: parseInt(barberStat.completed) || 0,
          cancelled: parseInt(barberStat.cancelled) || 0,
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
        highestRatedBooking: {
          bookingId: highestRatedBooking.bookingId,
          rating: parseFloat(highestRatedBooking.rating) || 0,
          date: highestRatedBooking.bookingDate,
        },
      };
    });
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
