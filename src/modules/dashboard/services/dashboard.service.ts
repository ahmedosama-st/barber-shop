import { Injectable } from '@nestjs/common';
import { FilterBarbersRequest } from '@modules/dashboard/requests/filter-barbers.request';
import { EntityManager, Repository } from 'typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { plainToInstance } from 'class-transformer';
import { InjectEntityManager, InjectRepository } from '@nestjs/typeorm';
import { getComparisonOperatorValue } from '@common/enums/comparison-operator.enum';
import {
  BarberDashboardSummaryDto,
  BarberDetailsDto,
  BarbersDashboardResponse,
} from '@modules/dashboard/responses/barbers-dashboard.response';
import { GetFinancialReportsRequest } from '@modules/dashboard/requests/get-financial-reports.request';
import { GetCustomerSatisfactionRequest } from '@modules/dashboard/requests/get-customer-satisfaction.request';
import { GetEmployeePerformanceRequest } from '@modules/dashboard/requests/get-employee-performance.request';
import {
  OwnerFinancialReportResponse,
  TransactionDto,
} from '@modules/dashboard/responses/owner-financial-report.response';
import { OwnerOverviewResponse } from '@modules/dashboard/responses/owner-overview.response';
import { CustomerSatisfactionResponse } from '@modules/dashboard/responses/customer-satisfaction.response';
import {
  EmployeePerformanceDto,
  EmployeePerformanceResponse,
} from '@modules/dashboard/responses/employee-performance.response';
import { AuditEntity } from '@modules/payment/entities/audit.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { UserEntity } from '@modules/user/entities/user.entity';
import { ReviewEntity } from '@modules/review/entities/review.entity';
import { RolesEnum } from '@common/enums/roles.enum';
import dayjs from 'dayjs';
import { UUID } from '@common/types/uuid.type';
import {
  GetSummaryRequest,
  SummaryRangeEnum,
} from '@modules/dashboard/requests/get-summary.request';
import { OwnerSummaryResponse } from '@modules/dashboard/responses/owner-summary.response';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import {
  GetTopServicesRequest,
  TopServicesRangeEnum,
} from '@modules/dashboard/requests/get-top-services.request';
import {
  TopServiceDto,
  TopServicesResponse,
} from '@modules/dashboard/responses/top-services.response';
import {
  GetMonthlyRevenueRequest,
  MonthlyRevenueRangeEnum,
} from '@modules/dashboard/requests/get-monthly-revenue.request';
import {
  MonthlyRevenueDto,
  MonthlyRevenueResponse,
} from '@modules/dashboard/responses/monthly-revenue.response';
import {
  BranchesOverviewResponse,
  BranchesOverviewSummaryDto,
  BranchOverviewDto,
  EmployeeOverviewDto,
} from '@modules/dashboard/responses/branches-overview.response';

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
    @InjectRepository(ReviewEntity)
    private readonly reviewRepository: Repository<ReviewEntity>,
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {}

  async getBarbers(
    query: FilterBarbersRequest,
  ): Promise<BarbersDashboardResponse> {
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

    // Calculate summary statistics and format barber details

    // Calculate summary statistics
    const totalBarbers = await this.barberRepository
      .createQueryBuilder('barber')
      .where('barber.deletedAt IS NULL')
      .getCount();

    const activeBarbers = await this.barberRepository
      .createQueryBuilder('barber')
      .where('barber.available = :isAvailable', { isAvailable: true })
      .andWhere('barber.deletedAt IS NULL')
      .getCount();

    const onLeaveBarbers = totalBarbers - activeBarbers;

    const totalAppointments = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .where('booking.status IN (:...statuses)', {
        statuses: DashboardService.COMPLETED_BOOKING_STATUSES,
      })
      .getCount();

    // Format barber details
    const barberDetails: BarberDetailsDto[] = [];

    for (const barber of entities) {
      // Get monthly revenue for this barber
      const monthlyRevenue = await this.entityManager
        .getRepository(AuditEntity)
        .createQueryBuilder('audit')
        .leftJoin('audit.booking', 'booking')
        .where('booking.barber_id = :barberId', { barberId: barber.id })
        .select('SUM(audit.amount)', 'total')
        .getRawOne();

      // Get appointments count for this barber
      const appointmentsCount = await this.entityManager
        .getRepository(BookingEntity)
        .createQueryBuilder('booking')
        .where('booking.barber_id = :barberId', { barberId: barber.id })
        .andWhere('booking.status IN (:...statuses)', {
          statuses: DashboardService.COMPLETED_BOOKING_STATUSES,
        })
        .getCount();

      const barberDetail = new BarberDetailsDto();
      barberDetail.name = barber.user?.username || 'Unknown';
      barberDetail.role =
        barber.user?.role === RolesEnum.Manager ? 'Manager' : 'Barber';
      barberDetail.status = barber.available ? 'Active' : 'On Leave';
      barberDetail.phone = barber.user?.phoneNumber
        ? `${barber.user.countryCode}${barber.user.phoneNumber}`
        : 'Not specified';
      barberDetail.email = barber.user?.email || 'Not specified';
      barberDetail.branch = `${barber.branch?.shop?.name || 'Branch'} - ${barber.branch?.city}`;
      barberDetail.joinDate = dayjs(barber.createdAt).format('YYYY-MM-DD');
      barberDetail.specialties = barber.specializations.map(
        (spec) => spec.service.name,
      );
      barberDetail.monthlyRevenue = parseFloat(monthlyRevenue?.total || '0');
      barberDetail.appointmentsCount = appointmentsCount;
      barberDetail.rating = parseFloat(barber.rating.toString());

      barberDetails.push(barberDetail);
    }

    // Create and return the dashboard response
    const dashboardResponse = new BarbersDashboardResponse();

    // Set summary
    dashboardResponse.summary = new BarberDashboardSummaryDto();
    dashboardResponse.summary.totalAppointments = totalAppointments;
    dashboardResponse.summary.totalBarbers = totalBarbers;
    dashboardResponse.summary.activeBarbers = activeBarbers;
    dashboardResponse.summary.onLeaveBarbers = onLeaveBarbers;

    // Set barbers
    dashboardResponse.barbers = barberDetails;

    return plainToInstance(BarbersDashboardResponse, dashboardResponse, {
      excludeExtraneousValues: true,
    });
  }

  async getOwnerFinancialReports(
    ownerId: UUID,
    request: GetFinancialReportsRequest,
  ): Promise<OwnerFinancialReportResponse> {
    const { fromDate, toDate } = this.calculateDateRange(request.range);
    const branchIds = await this.getBranchesForOwner(ownerId);

    if (branchIds.length === 0) {
      return plainToInstance(OwnerFinancialReportResponse, {
        totalRevenue: 0,
        transactions: [],
      });
    }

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

    if (branchIds.length === 0) {
      return plainToInstance(OwnerOverviewResponse, {
        totalBranches: 0,
        totalEmployees: 0,
        todayTransactionsCount: 0,
      });
    }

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

  async getCustomerSatisfaction(
    ownerId: UUID,
    request: GetCustomerSatisfactionRequest,
  ): Promise<CustomerSatisfactionResponse> {
    const { fromDate, toDate } = this.calculateDateRange(request.range);
    const branchIds = await this.getBranchesForOwner(ownerId);

    if (branchIds.length === 0) {
      return plainToInstance(CustomerSatisfactionResponse, {
        customerSatisfaction: {
          excellent: 0,
          veryGood: 0,
          good: 0,
          acceptable: 0,
        },
      });
    }

    const reviews = await this.reviewRepository
      .createQueryBuilder('review')
      .innerJoin('review.booking', 'booking')
      .innerJoin('booking.barber', 'barber')
      .innerJoin('barber.branch', 'branch')
      .where('branch.id IN (:...branchIds)', { branchIds })
      .andWhere('booking.bookingDate BETWEEN :fromDate AND :toDate', {
        fromDate,
        toDate,
      })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: DashboardService.COMPLETED_BOOKING_STATUSES,
      })
      .getMany();

    // Count total reviews
    const totalReviews = reviews.length;
    if (totalReviews === 0) {
      return plainToInstance(CustomerSatisfactionResponse, {
        customerSatisfaction: {
          excellent: 0,
          veryGood: 0,
          good: 0,
          acceptable: 0,
        },
      });
    }

    // Count reviews by rating category
    let excellentCount = 0;
    let veryGoodCount = 0;
    let goodCount = 0;
    let acceptableCount = 0;

    reviews.forEach((review) => {
      const rating = review.barber_rating;
      if (rating >= 4.5) {
        excellentCount++;
      } else if (rating >= 3.5) {
        veryGoodCount++;
      } else if (rating >= 2.5) {
        goodCount++;
      } else {
        acceptableCount++;
      }
    });

    // Calculate percentages
    const response = new CustomerSatisfactionResponse();
    response.customerSatisfaction = {
      excellent: Math.round((excellentCount / totalReviews) * 100),
      veryGood: Math.round((veryGoodCount / totalReviews) * 100),
      good: Math.round((goodCount / totalReviews) * 100),
      acceptable: Math.round((acceptableCount / totalReviews) * 100),
    };

    return plainToInstance(CustomerSatisfactionResponse, response, {
      excludeExtraneousValues: true,
    });
  }

  async getEmployeePerformance(
    ownerId: UUID,
    request: GetEmployeePerformanceRequest,
  ): Promise<EmployeePerformanceResponse> {
    const { fromDate, toDate } = this.calculateDateRange(request.range);
    const branchIds = await this.getBranchesForOwner(ownerId);

    if (branchIds.length === 0) {
      return plainToInstance(EmployeePerformanceResponse, {
        employeePerformance: [],
      });
    }

    // Get all employees (barbers) for the owner's branches
    const employees = await this.barberRepository
      .createQueryBuilder('barber')
      .innerJoinAndSelect('barber.user', 'user')
      .innerJoin('barber.branch', 'branch')
      .where('branch.id IN (:...branchIds)', { branchIds })
      .getMany();

    const employeePerformance: EmployeePerformanceDto[] = [];

    // For each employee, calculate performance metrics
    for (const employee of employees) {
      // Get completed bookings for this employee
      const bookings = await this.entityManager
        .createQueryBuilder()
        .select('booking')
        .from('bookings', 'booking')
        .where('booking.barber_id = :barberId', { barberId: employee.id })
        .andWhere('booking.bookingDate BETWEEN :fromDate AND :toDate', {
          fromDate,
          toDate,
        })
        .andWhere('booking.status IN (:...statuses)', {
          statuses: DashboardService.COMPLETED_BOOKING_STATUSES,
        })
        .getMany();

      // Skip employees with no bookings
      if (bookings.length === 0) {
        continue;
      }

      // Calculate total revenue
      const revenue = await this.entityManager
        .createQueryBuilder()
        .select('SUM(audit.amount)', 'total')
        .from('audits', 'audit')
        .innerJoin('bookings', 'booking', 'booking.id = audit.booking_id')
        .where('booking.barber_id = :barberId', { barberId: employee.id })
        .andWhere('booking.bookingDate BETWEEN :fromDate AND :toDate', {
          fromDate,
          toDate,
        })
        .andWhere('booking.status IN (:...statuses)', {
          statuses: DashboardService.COMPLETED_BOOKING_STATUSES,
        })
        .getRawOne();

      // Get average rating
      const avgRating = await this.entityManager
        .createQueryBuilder()
        .select('AVG(review.barber_rating)', 'avg')
        .from('reviews', 'review')
        .innerJoin('bookings', 'booking', 'booking.id = review.booking_id')
        .where('booking.barber_id = :barberId', { barberId: employee.id })
        .andWhere('booking.bookingDate BETWEEN :fromDate AND :toDate', {
          fromDate,
          toDate,
        })
        .getRawOne();

      // Calculate performance score (weighted combination of bookings, revenue, and rating)
      // This is a simple formula that can be adjusted based on business needs
      const appointmentsCount = bookings.length;
      const totalRevenue = revenue?.total ? parseFloat(revenue.total) : 0;
      const rating = avgRating?.avg ? parseFloat(avgRating.avg) : 0;

      // Performance formula: 30% bookings + 40% revenue + 30% rating (normalized to 0-100)
      const normalizedBookings = Math.min(appointmentsCount / 100, 1) * 100;
      const normalizedRevenue = Math.min(totalRevenue / 30000, 1) * 100;
      const normalizedRating = (rating / 5) * 100;

      const performance = Math.round(
        0.3 * normalizedBookings +
          0.4 * normalizedRevenue +
          0.3 * normalizedRating,
      );

      const employeeDto = new EmployeePerformanceDto();
      employeeDto.name = employee.user.username;
      employeeDto.appointments = appointmentsCount;
      employeeDto.revenue = totalRevenue;
      employeeDto.rating = parseFloat(rating.toFixed(1));
      employeeDto.performance = performance;

      employeePerformance.push(employeeDto);
    }

    // Sort by performance (descending)
    employeePerformance.sort((a, b) => b.performance - a.performance);

    const response = new EmployeePerformanceResponse();
    response.employeePerformance = employeePerformance;

    return plainToInstance(EmployeePerformanceResponse, response, {
      excludeExtraneousValues: true,
    });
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
      .andWhere('booking.bookingDate BETWEEN :fromDate AND :toDate', {
        fromDate,
        toDate,
      })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: [BookingStatusEnum.Completed, BookingStatusEnum.Confirmed],
      })
      .getCount();

    // Total Revenue in range
    const audits = await this.getAuditsForDateRange(
      branchIds,
      fromDate,
      toDate,
    );
    const totalRevenue = audits.reduce((sum, audit) => sum + audit.amount, 0);

    // Average Rating in range
    const reviews = await this.entityManager
      .getRepository(ReviewEntity)
      .createQueryBuilder('review')
      .where('review.branch_id IN (:...branchIds)', { branchIds })
      .andWhere('review.createdAt BETWEEN :fromDate AND :toDate', {
        fromDate,
        toDate,
      })
      .getMany();
    const totalRatings = reviews.length;
    const sumRatings = reviews.reduce(
      (sum, review) => sum + (review.barber_rating + review.branch_rating) / 2,
      0,
    );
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

  async getMonthlyRevenue(
    ownerId: UUID,
    request: GetMonthlyRevenueRequest,
  ): Promise<MonthlyRevenueResponse> {
    const branchIds = await this.getBranchesForOwner(ownerId);
    const { fromDate, toDate } = this.calculateMonthlyRevenueDateRange(
      request.range,
    );

    // Get all bookings with audits in the date range
    const bookings = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.audit', 'audit')
      .where('booking.branch_id IN (:...branchIds)', { branchIds })
      .andWhere('booking.bookingDate BETWEEN :fromDate AND :toDate', {
        fromDate,
        toDate,
      })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: DashboardService.COMPLETED_BOOKING_STATUSES,
      })
      .getMany();

    // Group by month and calculate statistics
    const monthlyStats = new Map<
      string,
      { revenue: number; appointments: number }
    >();
    const monthNames = [
      'يناير',
      'فبراير',
      'مارس',
      'أبريل',
      'مايو',
      'يونيو',
      'يوليو',
      'أغسطس',
      'سبتمبر',
      'أكتوبر',
      'نوفمبر',
      'ديسمبر',
    ];

    bookings.forEach((booking) => {
      const bookingDate = dayjs(booking.bookingDate);
      const monthKey = bookingDate.format('YYYY-MM');
      const monthName = monthNames[bookingDate.month()];

      const current = monthlyStats.get(monthKey) || {
        revenue: 0,
        appointments: 0,
      };
      current.appointments += 1;
      current.revenue += booking.audit ? booking.audit.amount : 0;
      monthlyStats.set(monthKey, current);
    });

    // Convert to response format and sort by month
    const monthlyRevenue: MonthlyRevenueDto[] = Array.from(
      monthlyStats.entries(),
    )
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([monthKey, stats]) => {
        const monthDate = dayjs(monthKey + '-01');
        const monthName = monthNames[monthDate.month()];

        const monthlyDto = new MonthlyRevenueDto();
        monthlyDto.month = monthName;
        monthlyDto.revenue = stats.revenue;
        monthlyDto.appointments = stats.appointments;
        return monthlyDto;
      });

    const response = new MonthlyRevenueResponse();
    response.monthlyRevenue = monthlyRevenue;

    return plainToInstance(MonthlyRevenueResponse, response, {
      excludeExtraneousValues: true,
    });
  }

  async getTopServices(
    ownerId: UUID,
    request: GetTopServicesRequest,
  ): Promise<TopServicesResponse> {
    const branchIds = await this.getBranchesForOwner(ownerId);
    const { fromDate, toDate } = this.calculateTopServicesDateRange(
      request.range,
    );

    // Get all bookings with services in the date range
    const bookings = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.services', 'service')
      .leftJoinAndSelect('booking.audit', 'audit')
      .where('booking.branch_id IN (:...branchIds)', { branchIds })
      .andWhere('booking.bookingDate BETWEEN :fromDate AND :toDate', {
        fromDate,
        toDate,
      })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: DashboardService.COMPLETED_BOOKING_STATUSES,
      })
      .getMany();

    // Calculate service statistics
    const serviceStats = new Map<string, { count: number; revenue: number }>();
    let totalBookings = 0;

    bookings.forEach((booking) => {
      booking.services.forEach((service) => {
        const current = serviceStats.get(service.name) || {
          count: 0,
          revenue: 0,
        };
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
        topService.percentage =
          totalBookings > 0
            ? Math.round((stats.count / totalBookings) * 100)
            : 0;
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

  async getBranchesOverview(ownerId: UUID): Promise<BranchesOverviewResponse> {
    const branchIds = await this.getBranchesForOwner(ownerId);

    // Get summary statistics
    const summary = await this.calculateBranchesOverviewSummary(branchIds);

    // Get branch details
    const branches = await this.getBranchDetails(branchIds);

    // Get employee details
    const employees = await this.getEmployeeDetails(branchIds);

    const response = new BranchesOverviewResponse();
    response.summary = summary;
    response.branches = branches;
    response.employees = employees;

    return plainToInstance(BranchesOverviewResponse, response, {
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

  private calculateSummaryDateRange(range: SummaryRangeEnum): {
    fromDate: Date;
    toDate: Date;
  } {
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

  private async calculateBranchesOverviewSummary(
    branchIds: string[],
  ): Promise<BranchesOverviewSummaryDto> {
    // Get total appointments
    const totalAppointments = await this.entityManager
      .getRepository(BookingEntity)
      .createQueryBuilder('booking')
      .where('booking.branch_id IN (:...branchIds)', { branchIds })
      .andWhere('booking.status IN (:...statuses)', {
        statuses: DashboardService.COMPLETED_BOOKING_STATUSES,
      })
      .getCount();

    // Get employee statistics
    const employeeStats = await this.entityManager
      .getRepository(BarberEntity)
      .createQueryBuilder('barber')
      .leftJoinAndSelect('barber.user', 'user')
      .where('barber.branch_id IN (:...branchIds)', { branchIds })
      .andWhere('barber.deletedAt IS NULL')
      .getMany();

    const totalEmployees = employeeStats.length;
    const employeesOnLeave = employeeStats.filter(
      (emp) => !emp.available,
    ).length;

    // Get branch statistics
    const branchStats = await this.entityManager
      .getRepository(BranchEntity)
      .createQueryBuilder('branch')
      .where('branch.id IN (:...branchIds)', { branchIds })
      .andWhere('branch.deletedAt IS NULL')
      .getMany();

    const totalBranches = branchStats.length;
    const activeBranches = branchStats.filter(
      (branch) => branch.isActive,
    ).length;
    const branchesUnderMaintenance = totalBranches - activeBranches;

    const summary = new BranchesOverviewSummaryDto();
    summary.totalAppointments = totalAppointments;
    summary.totalEmployees = totalEmployees;
    summary.employeesOnLeave = employeesOnLeave;
    summary.totalBranches = totalBranches;
    summary.activeBranches = activeBranches;
    summary.branchesUnderMaintenance = branchesUnderMaintenance;

    return summary;
  }

  private async getBranchDetails(
    branchIds: string[],
  ): Promise<BranchOverviewDto[]> {
    const branches = await this.entityManager
      .getRepository(BranchEntity)
      .createQueryBuilder('branch')
      .leftJoinAndSelect('branch.shop', 'shop')
      .leftJoinAndSelect('branch.services', 'services')
      .leftJoinAndSelect('branch.workingHours', 'workingHours')
      .leftJoinAndSelect('branch.barbers', 'barbers')
      .leftJoinAndSelect('barbers.user', 'barberUser')
      .where('branch.id IN (:...branchIds)', { branchIds })
      .andWhere('branch.deletedAt IS NULL')
      .getMany();

    const branchDetails: BranchOverviewDto[] = [];

    for (const branch of branches) {
      // Calculate monthly revenue for this branch
      const monthlyRevenue = await this.entityManager
        .getRepository(AuditEntity)
        .createQueryBuilder('audit')
        .leftJoin('audit.booking', 'booking')
        .where('booking.branch_id = :branchId', { branchId: branch.id })
        .select('SUM(audit.amount)', 'total')
        .getRawOne();

      // Get manager (first barber with manager role or first barber)
      const manager =
        branch.barbers.find((b) => b.user?.role === RolesEnum.Manager) ||
        branch.barbers[0];

      // Format working hours
      const workingHours =
        branch.workingHours.length > 0
          ? `${branch.workingHours[0].startTime} - ${branch.workingHours[0].endTime}`
          : 'غير محدد';

      const branchDetail = new BranchOverviewDto();
      branchDetail.name = `${branch.shop?.name || 'فرع'} - ${branch.city}`;
      branchDetail.location = `${branch.street}, ${branch.city}`;
      branchDetail.phone = `${branch.countryCode}${branch.phoneNumber}`;
      branchDetail.manager = manager?.user?.username || 'غير محدد';
      branchDetail.workingHours = workingHours;
      branchDetail.monthlyRevenue = parseFloat(monthlyRevenue?.total || '0');
      branchDetail.employeesCount = branch.barbers.length;
      branchDetail.rating = parseFloat(branch.rating.toString());
      branchDetail.services = branch.services.map((service) => service.name);
      branchDetail.status = branch.isActive ? 'نشط' : 'تحت الصيانة';
      branchDetail.openingDate = dayjs(branch.createdAt).format('YYYY-MM-DD');

      branchDetails.push(branchDetail);
    }

    return branchDetails;
  }

  private async getEmployeeDetails(
    branchIds: string[],
  ): Promise<EmployeeOverviewDto[]> {
    const employees = await this.entityManager
      .getRepository(BarberEntity)
      .createQueryBuilder('barber')
      .leftJoinAndSelect('barber.user', 'user')
      .leftJoinAndSelect('barber.branch', 'branch')
      .leftJoinAndSelect('branch.shop', 'shop')
      .leftJoinAndSelect('barber.specializations', 'specializations')
      .leftJoinAndSelect('specializations.service', 'service')
      .where('barber.branch_id IN (:...branchIds)', { branchIds })
      .andWhere('barber.deletedAt IS NULL')
      .getMany();

    const employeeDetails: EmployeeOverviewDto[] = [];

    for (const employee of employees) {
      // Calculate monthly revenue for this employee
      const monthlyRevenue = await this.entityManager
        .getRepository(AuditEntity)
        .createQueryBuilder('audit')
        .leftJoin('audit.booking', 'booking')
        .where('booking.barber_id = :barberId', { barberId: employee.id })
        .select('SUM(audit.amount)', 'total')
        .getRawOne();

      // Get appointments count for this employee
      const appointmentsCount = await this.entityManager
        .getRepository(BookingEntity)
        .createQueryBuilder('booking')
        .where('booking.barber_id = :barberId', { barberId: employee.id })
        .andWhere('booking.status IN (:...statuses)', {
          statuses: DashboardService.COMPLETED_BOOKING_STATUSES,
        })
        .getCount();

      const employeeDetail = new EmployeeOverviewDto();
      employeeDetail.name = employee.user?.username || 'غير محدد';
      employeeDetail.role =
        employee.user?.role === RolesEnum.Manager ? 'مدير' : 'حلاق';
      employeeDetail.status = employee.available ? 'نشط' : 'في إجازة';
      employeeDetail.phone = employee.user?.phoneNumber
        ? `${employee.user.countryCode}${employee.user.phoneNumber}`
        : 'غير محدد';
      employeeDetail.email = employee.user?.email || 'غير محدد';
      employeeDetail.branch = `${employee.branch?.shop?.name || 'فرع'} - ${employee.branch?.city}`;
      employeeDetail.joinDate = dayjs(employee.createdAt).format('YYYY-MM-DD');
      employeeDetail.specialties = employee.specializations.map(
        (spec) => spec.service.name,
      );
      employeeDetail.monthlyRevenue = parseFloat(monthlyRevenue?.total || '0');
      employeeDetail.appointmentsCount = appointmentsCount;
      employeeDetail.rating = parseFloat(employee.rating.toString());

      employeeDetails.push(employeeDetail);
    }

    return employeeDetails;
  }

  private calculateTopServicesDateRange(range: TopServicesRangeEnum): {
    fromDate: Date;
    toDate: Date;
  } {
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

  private calculateMonthlyRevenueDateRange(range: MonthlyRevenueRangeEnum): {
    fromDate: Date;
    toDate: Date;
  } {
    let days: number;
    switch (range) {
      case MonthlyRevenueRangeEnum.Weekly:
        days = 7;
        break;
      case MonthlyRevenueRangeEnum.Monthly:
        days = 30;
        break;
      case MonthlyRevenueRangeEnum.Quarterly:
        days = 90;
        break;
      case MonthlyRevenueRangeEnum.Yearly:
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
