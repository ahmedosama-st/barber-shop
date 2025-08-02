import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectEntityManager } from '@nestjs/typeorm';
import { Between, EntityManager, In, SelectQueryBuilder } from 'typeorm';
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
import {
  DailyTransactionsResponse,
  TransactionDetails,
} from '@modules/analytics/responses/daily-transactions.response';
import { DailySummaryQuery } from '@modules/analytics/dtos/daily-summary.query';
import {
  DailySummaryItem,
  DailySummaryResponse,
  DailySummaryTransaction,
} from '@modules/analytics/responses/daily-summary.response';
import { PassThrough } from 'stream';
import { PdfService } from '@common/pdf.service';
import dayjs from 'dayjs';
import { BarberPerformanceResponse } from '@modules/analytics/responses/barber-performance.response';
import { BarberStatsQuery } from '@modules/analytics/dtos/barber-stats.query';
import { BarberStatsResponse } from '@modules/analytics/responses/barber-stats.response';
import { GroupByEnum } from '@common/enums/group-by.enum';
import { PointsTransactionsEntity } from '@modules/points/entities/points-transactions.entity';
import { PointsTransactionEnum } from '@modules/points/enums/points-transaction.enum';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import { RolesEnum } from '@common/enums/roles.enum';
import { UserDto } from '@modules/user/dto/user.dto';
import { getPaymentMethodName } from '@modules/payment/enums/payment-method.enum';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
    private readonly settingsService: SettingsService,
    private readonly pdfService: PdfService,
  ) {}

  async getBarberStats(
    barberId: UUID,
    query: BarberStatsQuery,
  ): Promise<BarberStatsResponse | any> {
    const { from, to, groupBy } = query;
    const fromDate = dayjs(from);
    const toDate = dayjs(to);

    if (!groupBy) {
      return this.getBarberReport(barberId, fromDate, toDate);
    }

    return this.getBarberGroupedReport(barberId, fromDate, toDate, groupBy);
  }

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
      this.getBarberPerformance(from, to),
      this.getBookingMetrics(from, to),
      this.getRevenueMetrics(),
      this.getServicePopularity(),
      this.getRatingMetrics(),
      this.getOperationalEfficiency(),
    ]);

    const barberStats = barberPerformanceData.map((barber) => ({
      barberId: barber.barberId,
      completed: barber.bookings.completed,
      cancelled: barber.bookings.cancelled,
    }));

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

  async getDailyTransactions(
    date: string,
    user: UserDto,
  ): Promise<DailyTransactionsResponse> {
    const { startOfDay, endOfDay } = this.getDateRange(date);
    const bookings = await this.getBookingsForDateRange(
      startOfDay,
      endOfDay,
      user,
    );
    return this.processBookingsForResponse(bookings, date);
  }

  /**
   * Get daily transaction summaries with pagination and filtering
   * @param query Query parameters for filtering and pagination
   * @param user Current user object
   * @returns Daily transaction summaries grouped by day
   */
  async getDailyTransactionSummaries(
    query: DailySummaryQuery,
    user: UserDto,
  ): Promise<DailySummaryResponse> {
    const paginationParams = this.getPaginationParams(query);
    const queryBuilder = await this.buildBookingSummaryQuery(query, user);

    const totalCount = await queryBuilder.getCount();
    const bookings = await queryBuilder
      .skip(paginationParams.skip)
      .take(paginationParams.limit)
      .getMany();

    const dailySummaryItems = this.formatDailySummaryItems(bookings);

    return {
      data: dailySummaryItems,
      meta: {
        total: totalCount,
        page: paginationParams.page,
        limit: paginationParams.limit,
      },
    };
  }

  private getDateRange(date: string): { startOfDay: Date; endOfDay: Date } {
    return {
      startOfDay: dayjs(date).startOf('day').toDate(),
      endOfDay: dayjs(date).endOf('day').toDate(),
    };
  }

  private getPaginationParams(query: DailySummaryQuery): {
    page: number;
    limit: number;
    skip: number;
  } {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;
    return { page, limit, skip };
  }

  private async getOwnedBranchIds(userId: UUID): Promise<UUID[]> {
    return this.entityManager
      .getRepository(BranchEntity)
      .createQueryBuilder('branch')
      .select('branch.id')
      .where('branch.owner_id = :ownerId', { ownerId: userId })
      .getMany()
      .then((branches) => branches.map((branch) => branch.id));
  }

  private async getBookingsForDateRange(
    startOfDay: Date,
    endOfDay: Date,
    user: UserDto,
  ): Promise<BookingEntity[]> {
    const baseRelations = [
      'user',
      'barber',
      'barber.user',
      'services',
      'timeSlots',
      'audit',
    ];

    if (user.role === RolesEnum.Owner) {
      const ownedBranchIds = await this.getOwnedBranchIds(user.id);

      return this.entityManager
        .getRepository(BookingEntity)
        .createQueryBuilder('booking')
        .leftJoinAndSelect('booking.user', 'user')
        .leftJoinAndSelect('booking.barber', 'barber')
        .leftJoinAndSelect('barber.user', 'barberUser')
        .leftJoinAndSelect('booking.services', 'services')
        .leftJoinAndSelect('booking.timeSlots', 'timeSlots')
        .leftJoinAndSelect('booking.audit', 'audit')
        .where('booking.bookingDate BETWEEN :start AND :end', {
          start: startOfDay,
          end: endOfDay,
        })
        .andWhere('booking.status IN (:...statuses)', {
          statuses: [BookingStatusEnum.Confirmed, BookingStatusEnum.Completed],
        })
        .andWhere('booking.branch_id IN (:...branchIds)', {
          branchIds: ownedBranchIds,
        })
        .getMany();
    }

    return this.entityManager.find(BookingEntity, {
      where: {
        bookingDate: Between(startOfDay, endOfDay),
        status: In([BookingStatusEnum.Confirmed, BookingStatusEnum.Completed]),
      },
      relations: baseRelations,
    });
  }

  private async buildBookingSummaryQuery(
    query: DailySummaryQuery,
    user: UserDto,
  ): Promise<SelectQueryBuilder<BookingEntity>> {
    const queryBuilder = this.entityManager
      .createQueryBuilder(BookingEntity, 'booking')
      .leftJoinAndSelect('booking.user', 'user')
      .leftJoinAndSelect('booking.barber', 'barber')
      .leftJoinAndSelect('barber.user', 'barberUser')
      .leftJoinAndSelect('booking.services', 'services')
      .leftJoinAndSelect('booking.branch', 'branch')
      .where('booking.status IN (:...statuses)', {
        statuses: [BookingStatusEnum.Confirmed, BookingStatusEnum.Completed],
      });

    this.applyDateFilters(queryBuilder, query);
    this.applyEntityFilters(queryBuilder, query);

    if (user.role === RolesEnum.Owner) {
      const ownedBranchIds = await this.getOwnedBranchIds(user.id);
      queryBuilder.andWhere('booking.branch_id IN (:...branchIds)', {
        branchIds: ownedBranchIds,
      });
    }

    return queryBuilder.orderBy('booking.bookingDate', 'DESC');
  }

  private applyDateFilters(
    queryBuilder: SelectQueryBuilder<BookingEntity>,
    query: DailySummaryQuery,
  ): void {
    if (query.from_date && query.to_date) {
      queryBuilder.andWhere('booking.bookingDate BETWEEN :from AND :to', {
        from: dayjs(query.from_date).startOf('day').toDate(),
        to: dayjs(query.to_date).endOf('day').toDate(),
      });
    } else if (query.from_date) {
      queryBuilder.andWhere('booking.bookingDate >= :from', {
        from: dayjs(query.from_date).startOf('day').toDate(),
      });
    } else if (query.to_date) {
      queryBuilder.andWhere('booking.bookingDate <= :to', {
        to: dayjs(query.to_date).endOf('day').toDate(),
      });
    }
  }

  private applyEntityFilters(
    queryBuilder: SelectQueryBuilder<BookingEntity>,
    query: DailySummaryQuery,
  ): void {
    if (query.branch_id) {
      queryBuilder.andWhere('branch.id = :branchId', {
        branchId: query.branch_id,
      });
    }

    if (query.employee_id) {
      queryBuilder.andWhere('barber.id = :barberId', {
        barberId: query.employee_id,
      });
    }

    if (query.service_id) {
      queryBuilder.andWhere('services.id = :serviceId', {
        serviceId: query.service_id,
      });
    }
  }

  private formatDailySummaryItems(
    bookings: BookingEntity[],
  ): DailySummaryItem[] {
    const bookingsByDay = this.groupBookingsByDay(bookings);
    const arabicDayNames = [
      'الأحد',
      'الإثنين',
      'الثلاثاء',
      'الأربعاء',
      'الخميس',
      'الجمعة',
      'السبت',
    ];

    return Object.entries(bookingsByDay)
      .map(([date, dayBookings]) => {
        const dayOfWeek = dayjs(date).day();
        const arabicDayName = arabicDayNames[dayOfWeek];

        const transactions: DailySummaryTransaction[] = dayBookings.map(
          (booking) => ({
            customer_name: booking.user?.username || 'Unknown',
            service_name: this.getServiceNames(booking.services),
            time: dayjs(booking.bookingDate).format('HH:mm'),
            amount: booking.totalAmount,
          }),
        );

        return {
          date,
          day: arabicDayName,
          total_transactions: transactions.length,
          total_amount: transactions.reduce(
            (sum, transaction) => sum + transaction.amount,
            0,
          ),
          transactions,
        };
      })
      .sort((a, b) => dayjs(b.date).unix() - dayjs(a.date).unix());
  }

  private getServiceNames(services: any[]): string {
    return services && services.length > 0
      ? services.map((service) => service.name).join(', ')
      : 'Unknown Service';
  }
  private async getBarberReport(
    barberId: UUID,
    fromDate: dayjs.Dayjs,
    toDate: dayjs.Dayjs,
  ) {
    const [hasBookings, hasRatings, revenue] = await Promise.all([
      this.hasBookingsForPeriod(barberId, fromDate, toDate),
      this.hasRatingsForPeriod(barberId, fromDate, toDate),
      this.getRevenue(barberId, fromDate, toDate),
    ]);

    const [bookingsStats, ratingsStats] = await Promise.all([
      hasBookings
        ? this.getBookingsStats(barberId, fromDate, toDate)
        : Promise.resolve({}),
      hasRatings
        ? this.getRatingsStats(barberId, fromDate, toDate)
        : Promise.resolve({}),
    ]);

    return {
      bookings: bookingsStats,
      ratings: ratingsStats,
      revenue,
    };
  }

  private async getBarberGroupedReport(
    barberId: UUID,
    fromDate: dayjs.Dayjs,
    toDate: dayjs.Dayjs,
    groupBy: GroupByEnum,
  ) {
    const periods = this.generateDatePeriods(fromDate, toDate, groupBy);
    const response: BarberStatsResponse = {};

    await Promise.all(
      periods.map(async (period) => {
        const periodKey = period.start.format('YYYY-MM-DD');

        const [hasBookings, hasRatings, revenue] = await Promise.all([
          this.hasBookingsForPeriod(barberId, period.start, period.end),
          this.hasRatingsForPeriod(barberId, period.start, period.end),
          this.getRevenue(barberId, period.start, period.end),
        ]);

        const [bookingsStats, ratingsStats] = await Promise.all([
          hasBookings
            ? this.getBookingsStats(barberId, period.start, period.end)
            : Promise.resolve({}),
          hasRatings
            ? this.getRatingsStats(barberId, period.start, period.end)
            : Promise.resolve({}),
        ]);

        response[periodKey] = {
          bookings: bookingsStats,
          ratings: ratingsStats,
          revenue,
        };
      }),
    );

    return response;
  }

  private generateDatePeriods(
    fromDate: dayjs.Dayjs,
    toDate: dayjs.Dayjs,
    groupBy: GroupByEnum,
  ) {
    const periods = [];
    let currentStart = fromDate;

    while (
      currentStart.isBefore(toDate) ||
      currentStart.isSame(toDate, 'day')
    ) {
      let currentEnd = currentStart.endOf(
        groupBy === GroupByEnum.Day
          ? 'day'
          : groupBy === GroupByEnum.Week
            ? 'week'
            : 'month',
      );

      if (currentEnd.isAfter(toDate)) {
        currentEnd = toDate;
      }

      periods.push({ start: currentStart, end: currentEnd });

      currentStart = currentStart.add(
        1,
        groupBy === GroupByEnum.Day
          ? 'day'
          : groupBy === GroupByEnum.Week
            ? 'week'
            : 'month',
      );
    }

    return periods;
  }

  private async getBookingsStats(
    barberId: UUID,
    fromDate: dayjs.Dayjs,
    toDate: dayjs.Dayjs,
  ) {
    // Use a single query with conditional aggregation
    const result = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .select([
        'COUNT(*) as "totalBookings"',
        'SUM(CASE WHEN booking.status = :completedStatus THEN 1 ELSE 0 END) as "completedBookings"',
        'SUM(CASE WHEN booking.status = :cancelledStatus THEN 1 ELSE 0 END) as "cancelledBookings"',
      ])
      .where('booking.barber_id = :barberId', { barberId })
      .andWhere('booking.booking_date BETWEEN :from AND :to', {
        from: fromDate.toDate(),
        to: toDate.toDate(),
      })
      .setParameters({
        completedStatus: 'Completed',
        cancelledStatus: 'Cancelled',
      })
      .getRawOne();

    const completedToCancelledRatio =
      result.cancelledBookings > 0
        ? Math.round(
            (result.completedBookings / result.cancelledBookings) * 100,
          )
        : result.completedBookings > 0
          ? 100
          : 0;

    return {
      totalBookings: parseInt(result.totalBookings) || 0,
      completedBookings: parseInt(result.completedBookings) || 0,
      cancelledBookings: parseInt(result.cancelledBookings) || 0,
      completedToCancelledRatio,
    };
  }

  private async getRatingsStats(
    barberId: UUID,
    fromDate: dayjs.Dayjs,
    toDate: dayjs.Dayjs,
  ) {
    const ratings = await this.entityManager
      .getRepository(ReviewEntity)
      .createQueryBuilder('review')
      .innerJoin('review.booking', 'booking')
      .select([
        'review.barber_rating AS rating',
        'review.barber_comment AS comment',
      ])
      .where('review.barber_id = :barberId', { barberId })
      .andWhere('booking.booking_date BETWEEN :from AND :to', {
        from: fromDate.toDate(),
        to: toDate.toDate(),
      })
      .andWhere('review.status = :status', { status: 'Filled' })
      .orderBy('review.barber_rating', 'DESC')
      .getRawMany();

    if (ratings.length === 0) {
      return {
        topRating: 0,
        topComment: '',
        averageRating: 0,
        lowestRating: 0,
        lowestComment: '',
      };
    }

    const sum = ratings.reduce(
      (acc, { rating }) => acc + parseFloat(rating),
      0,
    );
    const averageRating = sum / ratings.length;

    return {
      topRating: ratings[0].rating,
      topComment: ratings[0].comment || '',
      averageRating,
      lowestRating: ratings[ratings.length - 1].rating,
      lowestComment: ratings[ratings.length - 1].comment || '',
    };
  }

  private async hasBookingsForPeriod(
    barberId: UUID,
    fromDate: dayjs.Dayjs,
    toDate: dayjs.Dayjs,
  ): Promise<boolean> {
    const result = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .select('1')
      .where('booking.barber_id = :barberId', { barberId })
      .andWhere('booking.booking_date BETWEEN :from AND :to', {
        from: fromDate.toDate(),
        to: toDate.toDate(),
      })
      .limit(1)
      .getRawOne();

    return !!result;
  }

  private async hasRatingsForPeriod(
    barberId: UUID,
    fromDate: dayjs.Dayjs,
    toDate: dayjs.Dayjs,
  ): Promise<boolean> {
    const result = await this.entityManager
      .getRepository(ReviewEntity)
      .createQueryBuilder('review')
      .innerJoin('review.booking', 'booking')
      .select('1')
      .where('review.barber_id = :barberId', { barberId })
      .andWhere('booking.booking_date BETWEEN :from AND :to', {
        from: fromDate.toDate(),
        to: toDate.toDate(),
      })
      .andWhere('review.status = :status', { status: 'Filled' })
      .limit(1)
      .getRawOne();

    return !!result;
  }

  private async getRevenue(
    barberId: UUID,
    fromDate: dayjs.Dayjs,
    toDate: dayjs.Dayjs,
  ) {
    const result = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .select('COALESCE(SUM(booking.total_amount), 0)', 'revenue')
      .where('booking.barber_id = :barberId', { barberId })
      .andWhere('booking.booking_date BETWEEN :from AND :to', {
        from: fromDate.toDate(),
        to: toDate.toDate(),
      })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: ['Confirmed', 'Completed'],
      })
      .getRawOne();

    return parseFloat(result.revenue);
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

      return applyDateFilter(query).getRawMany();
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

      return applyDateFilter(query).getRawMany();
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

      return applyDateFilter(query).getRawMany();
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

    return bookingStats.map((stat) => {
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

  private processBookingsForResponse(
    bookings: BookingEntity[],
    date: string,
  ): DailyTransactionsResponse {
    const arabicDayNames = [
      'الأحد',
      'الإثنين',
      'الثلاثاء',
      'الأربعاء',
      'الخميس',
      'الجمعة',
      'السبت',
    ];

    const dayOfWeek = dayjs(date).day();
    const arabicDayName = arabicDayNames[dayOfWeek];

    const hijriDate = date;

    const transactions: TransactionDetails[] = bookings.map((booking) => {
      const timeSlots = booking.timeSlots || [];

      // Helper function to combine booking date with time
      const combineDateTime = (timeString: string, bookingDate: string) => {
        if (!timeString) return dayjs(bookingDate);

        // If timeString is already a full datetime, use it directly
        if (timeString.includes('T') || timeString.includes(' ')) {
          return dayjs(timeString);
        }

        // If it's just a time (e.g., "14:30"), combine with booking date
        const [hours, minutes] = timeString.split(':').map(Number);
        return dayjs(bookingDate)
          .hour(hours)
          .minute(minutes)
          .second(0)
          .millisecond(0);
      };

      const sortedTimeSlots = [...timeSlots].sort((a, b) => {
        const startTimeA = combineDateTime(
          a.startTime,
          booking.bookingDate.toDateString(),
        );
        const startTimeB = combineDateTime(
          b.startTime,
          booking.bookingDate.toDateString(),
        );
        return startTimeA.toDate().getTime() - startTimeB.toDate().getTime();
      });

      const startTime =
        sortedTimeSlots.length > 0
          ? sortedTimeSlots[0].startTime
          : booking.bookingDate;

      const endTime =
        sortedTimeSlots.length > 0
          ? sortedTimeSlots[sortedTimeSlots.length - 1].endTime
          : booking.bookingDate;

      // Calculate total duration in minutes
      const totalDuration = sortedTimeSlots.reduce((total, slot) => {
        const slotStart = combineDateTime(
          slot.startTime,
          booking.bookingDate.toDateString(),
        );
        const slotEnd = combineDateTime(
          slot.endTime,
          booking.bookingDate.toDateString(),
        );

        if (!slotStart.isValid() || !slotEnd.isValid()) {
          return total;
        }

        return total + slotEnd.diff(slotStart, 'minutes');
      }, 0);

      // Get service names
      const serviceNames = booking.services
        ? booking.services.map((service) => service.name).join(', ')
        : '';

      // Get payment method from audit if available
      const paymentMethod =
        getPaymentMethodName(booking.audit?.paymentMethodId) || 'Unknown';

      return {
        id: booking.id,
        customerName: booking.user?.username || 'Unknown',
        serviceName: serviceNames,
        serviceDuration: totalDuration,
        startTime: startTime.toString(),
        endTime: endTime.toString(),
        amount: booking.totalAmount,
        paymentMethod: paymentMethod,
        staffMemberName: booking.barber?.user?.username || 'Unknown',
        status: booking.status,
      };
    });

    // Calculate totals
    const totalTransactions = transactions.length;
    const totalAmount = transactions.reduce(
      (sum, transaction) => sum + transaction.amount,
      0,
    );

    return {
      date: hijriDate,
      dayName: arabicDayName,
      totalTransactions,
      totalAmount,
      transactions,
    };
  }

  /**
   * Group bookings by day (date string)
   * @param bookings Array of booking entities
   * @returns Object with date strings as keys and arrays of bookings as values
   */
  private groupBookingsByDay(
    bookings: BookingEntity[],
  ): Record<string, BookingEntity[]> {
    const bookingsByDay: Record<string, BookingEntity[]> = {};

    bookings.forEach((booking) => {
      const dateString = dayjs(booking.bookingDate).format('YYYY-MM-DD');

      if (!bookingsByDay[dateString]) {
        bookingsByDay[dateString] = [];
      }

      bookingsByDay[dateString].push(booking);
    });

    return bookingsByDay;
  }
}
