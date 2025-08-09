import { Injectable } from '@nestjs/common';
import { FilterBarbersRequest } from '@modules/dashboard/requests/filter-barbers.request';
import { EntityManager, Repository } from 'typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { plainToInstance } from 'class-transformer';
import { InjectEntityManager, InjectRepository } from '@nestjs/typeorm';
import { getComparisonOperatorValue } from '@common/enums/comparison-operator.enum';
import { GetBarbersResponse } from '@modules/dashboard/responses/get-barbers.response';
import { GetFinancialReportsRequest } from '@modules/dashboard/requests/get-financial-reports.request';
import {
  OwnerFinancialReportResponse,
  TransactionDto,
} from '@modules/dashboard/responses/owner-financial-report.response';
import { OwnerOverviewResponse } from '@modules/dashboard/responses/owner-overview.response';
import { AuditEntity } from '@modules/payment/entities/audit.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { UserEntity } from '@modules/user/entities/user.entity';
import { RolesEnum } from '@common/enums/roles.enum';
import dayjs from 'dayjs';
import { UUID } from '@common/types/uuid.type';
import { GetSummaryRequest, SummaryRangeEnum } from '@modules/dashboard/requests/get-summary.request';
import { OwnerSummaryResponse } from '@modules/dashboard/responses/owner-summary.response';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { ReviewEntity } from '@modules/review/entities/review.entity';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import { GetTopServicesRequest, TopServicesRangeEnum } from '@modules/dashboard/requests/get-top-services.request';
import { TopServicesResponse, TopServiceDto } from '@modules/dashboard/responses/top-services.response';
import { ServiceEntity } from '@modules/service/entities/service.entity';

@Injectable()
export class DashboardService {
  private static readonly COMPLETED_BOOKING_STATUSES = [
    'Completed',
    'Confirmed',
  ] as const;
  private static readonly EMPLOYEE_ROLES = [
    RolesEnum.Barber,
    RolesEnum.Manager,
  ] as const;
  private static readonly DEFAULT_DAYS_RANGE = 30;

  constructor(
    @InjectRepository(BarberEntity)
    private readonly barberRepository: Repository<BarberEntity>,
    @InjectRepository(AuditEntity)
    private readonly auditRepository: Repository<AuditEntity>,
    @InjectRepository(BranchEntity)
    private readonly branchRepository: Repository<BranchEntity>,
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {}

  async getBarbers(query: FilterBarbersRequest): Promise<GetBarbersResponse[]> {
    const queryBuilder = this.barberRepository
      .createQueryBuilder('barber')
      .leftJoinAndSelect('barber.branch', 'branch')
      .leftJoinAndSelect('barber.user', 'user')
      .leftJoinAndSelect('barber.workingHours', 'workingHours')
      .leftJoinAndSelect('barber.specializations', 'specializations')
      .leftJoinAndSelect('specializations.service', 'service')
      .where('barber.available = :isAvailable', {
        isAvailable: query.isAvailable ?? true,
      })
      .andWhere('barber.deletedAt IS NULL')
      .orderBy('barber.createdAt', 'DESC');

    if (query.name) {
      queryBuilder.andWhere('user.username ILIKE :name', {
        name: `%${query.name}%`,
      });
    }

    if (query.rating) {
      queryBuilder.andWhere(
        `barber.rating ${getComparisonOperatorValue(query.rating.operator)} :rating`,
        {
          rating: query.rating.value,
        },
      );
    }

    if (query.branchIds) {
      queryBuilder.andWhere('branch.id IN (:...branchIds)', {
        branchIds: query.branchIds,
      });
    }

    const entities = await queryBuilder.getMany();

    return plainToInstance(GetBarbersResponse, entities, {
      excludeExtraneousValues: true,
    });
  }

  async getOwnerFinancialReports(
    ownerId: UUID,
    request: GetFinancialReportsRequest,
  ): Promise<OwnerFinancialReportResponse> {
    const { fromDate, toDate } = this.calculateDateRange(request.range);
    const branchIds = await this.getBranchesForOwner(ownerId);

    const audits = await this.getAuditsForDateRange(
      branchIds,
      fromDate,
      toDate,
    );
    const totalRevenue = audits.reduce((sum, audit) => sum + audit.amount, 0);

    const transactions = audits.map((audit) => {
      const transaction = new TransactionDto();
      transaction.date = dayjs(audit.booking.bookingDate).format('YYYY-MM-DD');
      transaction.amount = audit.amount;
      transaction.description = `Booking - ${audit.branch.city}`;
      return transaction;
    });

    const response = new OwnerFinancialReportResponse();
    response.totalRevenue = totalRevenue;
    response.transactions = transactions;

    return plainToInstance(OwnerFinancialReportResponse, response, {
      excludeExtraneousValues: true,
    });
  }

  async getOwnerOverview(ownerId: UUID): Promise<OwnerOverviewResponse> {
    const branchIds = await this.getBranchesForOwner(ownerId);
    const totalBranches = branchIds.length;

    const totalEmployees = await this.entityManager
      .getRepository(UserEntity)
      .createQueryBuilder('user')
      .innerJoin('barbers', 'barber', 'barber.user_id = user.id')
      .innerJoin('branches', 'branch', 'branch.id = barber.branch_id')
      .where('branch.id IN (:...branchIds)', { branchIds })
      .andWhere('user.role IN (:...roles)', {
        roles: DashboardService.EMPLOYEE_ROLES,
      })
      .getCount();

    const { fromDate: todayStart, toDate: todayEnd } =
      this.calculateDateRange('1d');
    const todayTransactionsCount = await this.getAuditsCountForDateRange(
      branchIds,
      todayStart,
      todayEnd,
    );

    const response = new OwnerOverviewResponse();
    response.totalBranches = totalBranches;
    response.totalEmployees = totalEmployees;
    response.todayTransactionsCount = todayTransactionsCount;

    return plainToInstance(OwnerOverviewResponse, response, {
      excludeExtraneousValues: true,
    });
  }

  private calculateDateRange(range?: string): { fromDate: Date; toDate: Date } {
    const days = this.parseDaysFromRange(range);
    const fromDate = dayjs().subtract(days, 'day').startOf('day').toDate();
    const toDate = dayjs().endOf('day').toDate();
    return { fromDate, toDate };
  }

  private async getAuditsForDateRange(
    branchIds: string[],
    fromDate: Date,
    toDate: Date,
  ) {
    return this.auditRepository
      .createQueryBuilder('audit')
      .innerJoinAndSelect('audit.branch', 'branch')
      .innerJoinAndSelect('audit.booking', 'booking')
      .where('branch.id IN (:...branchIds)', { branchIds })
      .andWhere('booking.bookingDate BETWEEN :fromDate AND :toDate', {
        fromDate,
        toDate,
      })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: DashboardService.COMPLETED_BOOKING_STATUSES,
      })
      .orderBy('booking.bookingDate', 'DESC')
      .getMany();
  }

  private async getAuditsCountForDateRange(
    branchIds: string[],
    fromDate: Date,
    toDate: Date,
  ): Promise<number> {
    return this.auditRepository
      .createQueryBuilder('audit')
      .innerJoin('audit.branch', 'branch')
      .innerJoin('audit.booking', 'booking')
      .where('branch.id IN (:...branchIds)', { branchIds })
      .andWhere('booking.bookingDate BETWEEN :fromDate AND :toDate', {
        fromDate,
        toDate,
      })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: DashboardService.COMPLETED_BOOKING_STATUSES,
      })
      .getCount();
  }

  private parseDaysFromRange(range: string = '30d'): number {
    const match = range.match(/^(\d+)d$/);
    if (match) {
      return parseInt(match[1], 10);
    }
    return DashboardService.DEFAULT_DAYS_RANGE;
  }

  private async getBranchesForOwner(ownerId: UUID): Promise<string[]> {
    const branches = await this.branchRepository
      .createQueryBuilder('branch')
      .innerJoin('branch.shop', 'shop')
      .innerJoin('users', 'user', 'user.id = :ownerId AND user.role = :role', {
        ownerId,
        role: RolesEnum.Owner,
      })
      .getMany();
    return branches.map((branch) => branch.id);
  }

  async getOwnerSummary(
    ownerId: UUID,
    request: GetSummaryRequest,
  ): Promise<OwnerSummaryResponse> {
    const branchIds = await this.getBranchesForOwner(ownerId);
    const { fromDate, toDate } = this.calculateSummaryDateRange(request.range);

    // Total Employees (current total, not range-based)
    const totalEmployees = await this.entityManager
      .getRepository(UserEntity)
      .createQueryBuilder('user')
      .innerJoin('barbers', 'barber', 'barber.user_id = user.id')
      .innerJoin('branches', 'branch', 'branch.id = barber.branch_id')
      .where('branch.id IN (:...branchIds)', { branchIds })
      .andWhere('user.role IN (:...roles)', {
        roles: DashboardService.EMPLOYEE_ROLES,
      })
      .getCount();

    // Total Appointments in range
    const totalAppointments = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .where('booking.branch_id IN (:...branchIds)', { branchIds })
      .andWhere('booking.bookingDate BETWEEN :fromDate AND :toDate', { fromDate, toDate })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: [BookingStatusEnum.Completed, BookingStatusEnum.Confirmed],
      })
      .getCount();

    // Total Revenue in range
    const audits = await this.getAuditsForDateRange(branchIds, fromDate, toDate);
    const totalRevenue = audits.reduce((sum, audit) => sum + audit.amount, 0);

    // Average Rating in range
    const reviews = await this.entityManager
      .getRepository(ReviewEntity)
      .createQueryBuilder('review')
      .where('review.branch_id IN (:...branchIds)', { branchIds })
      .andWhere('review.createdAt BETWEEN :fromDate AND :toDate', { fromDate, toDate })
      .getMany();
    const totalRatings = reviews.length;
    const sumRatings = reviews.reduce((sum, review) => sum + (review.barber_rating + review.branch_rating) / 2, 0);
    const averageRating = totalRatings > 0 ? sumRatings / totalRatings : 0;

    const response = new OwnerSummaryResponse();
    response.totalEmployees = totalEmployees;
    response.averageRating = parseFloat(averageRating.toFixed(2));
    response.totalAppointments = totalAppointments;
    response.totalRevenue = totalRevenue;

    return plainToInstance(OwnerSummaryResponse, response, {
      excludeExtraneousValues: true,
    });
  }

  private calculateSummaryDateRange(range: SummaryRangeEnum): { fromDate: Date; toDate: Date } {
    let days: number;
    switch (range) {
      case SummaryRangeEnum.Weekly:
        days = 7;
        break;
      case SummaryRangeEnum.Monthly:
        days = 30;
        break;
      case SummaryRangeEnum.Quarterly:
        days = 90;
        break;
      case SummaryRangeEnum.Yearly:
        days = 365;
        break;
      default:
        days = 30;
    }
    const fromDate = dayjs().subtract(days, 'day').startOf('day').toDate();
    const toDate = dayjs().endOf('day').toDate();
    return { fromDate, toDate };
  }

  async getTopServices(
    ownerId: UUID,
    request: GetTopServicesRequest,
  ): Promise<TopServicesResponse> {
    const branchIds = await this.getBranchesForOwner(ownerId);
    const { fromDate, toDate } = this.calculateTopServicesDateRange(request.range);

    // Get all bookings with services in the date range
    const bookings = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.services', 'service')
      .leftJoinAndSelect('booking.audit', 'audit')
      .where('booking.branch_id IN (:...branchIds)', { branchIds })
      .andWhere('booking.bookingDate BETWEEN :fromDate AND :toDate', { fromDate, toDate })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: DashboardService.COMPLETED_BOOKING_STATUSES,
      })
      .getMany();

    // Calculate service statistics
    const serviceStats = new Map<string, { count: number; revenue: number }>();
    let totalBookings = 0;

    bookings.forEach(booking => {
      booking.services.forEach(service => {
        const current = serviceStats.get(service.name) || { count: 0, revenue: 0 };
        current.count += 1;
        current.revenue += booking.audit ? booking.audit.amount : 0;
        serviceStats.set(service.name, current);
        totalBookings += 1;
      });
    });

    // Convert to response format and calculate percentages
    const topServices: TopServiceDto[] = Array.from(serviceStats.entries())
      .map(([name, stats]) => {
        const topService = new TopServiceDto();
        topService.name = name;
        topService.count = stats.count;
        topService.percentage = totalBookings > 0 ? Math.round((stats.count / totalBookings) * 100) : 0;
        topService.revenue = stats.revenue;
        return topService;
      })
      .sort((a, b) => b.count - a.count); // Sort by count descending

    const response = new TopServicesResponse();
    response.topServices = topServices;

    return plainToInstance(TopServicesResponse, response, {
      excludeExtraneousValues: true,
    });
  }

  private calculateTopServicesDateRange(range: TopServicesRangeEnum): { fromDate: Date; toDate: Date } {
    let days: number;
    switch (range) {
      case TopServicesRangeEnum.Weekly:
        days = 7;
        break;
      case TopServicesRangeEnum.Monthly:
        days = 30;
        break;
      case TopServicesRangeEnum.Quarterly:
        days = 90;
        break;
      case TopServicesRangeEnum.Yearly:
        days = 365;
        break;
      default:
        days = 30;
    }
    const fromDate = dayjs().subtract(days, 'day').startOf('day').toDate();
    const toDate = dayjs().endOf('day').toDate();
    return { fromDate, toDate };
  }
}
