import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';
import { DashboardService } from '@modules/dashboard/services/dashboard.service';
import { FilterBarbersRequest } from '@modules/dashboard/requests/filter-barbers.request';
import { GetFinancialReportsRequest } from '@modules/dashboard/requests/get-financial-reports.request';
import { GetCustomerSatisfactionRequest } from '@modules/dashboard/requests/get-customer-satisfaction.request';
import { GetEmployeePerformanceRequest } from '@modules/dashboard/requests/get-employee-performance.request';
import { UserId } from '@/decorators/user-id.decorator';
import { UUID } from '@common/types/uuid.type';
import { GetSummaryRequest } from '@modules/dashboard/requests/get-summary.request';
import { GetTopServicesRequest } from '@modules/dashboard/requests/get-top-services.request';
import { GetMonthlyRevenueRequest } from '@modules/dashboard/requests/get-monthly-revenue.request';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Post('/barbers')
  @Roles(RolesEnum.Admin, RolesEnum.Owner)
  getBarbers(@Body() filterBarbersRequest: FilterBarbersRequest) {
    return this.dashboardService.getBarbers(filterBarbersRequest);
  }

  @Get('/owner/financial-reports')
  @Roles(RolesEnum.Owner)
  getFinancialReports(
    @Query() getFinancialReportsRequest: GetFinancialReportsRequest,
    @UserId() userId: UUID,
  ) {
    return this.dashboardService.getOwnerFinancialReports(
      userId,
      getFinancialReportsRequest,
    );
  }

  @Get('/owner/overview')
  @Roles(RolesEnum.Owner)
  getOverview(@UserId() userId: UUID) {
    return this.dashboardService.getOwnerOverview(userId);
  }

  @Get('/customer-satisfaction')
  @Roles(RolesEnum.Owner, RolesEnum.Admin)
  getCustomerSatisfaction(
    @Query() getCustomerSatisfactionRequest: GetCustomerSatisfactionRequest,
    @UserId() userId: UUID,
  ) {
    return this.dashboardService.getCustomerSatisfaction(
      userId,
      getCustomerSatisfactionRequest,
    );
  }

  @Get('/employee-performance')
  @Roles(RolesEnum.Owner)
  getEmployeePerformance(
    @Query() getEmployeePerformanceRequest: GetEmployeePerformanceRequest,
    @UserId() userId: UUID,
  ) {
    return this.dashboardService.getEmployeePerformance(
      userId,
      getEmployeePerformanceRequest,
    );
  }

  @Get('/owner/summary')
  @Roles(RolesEnum.Owner)
  getSummary(
    @Query() getSummaryRequest: GetSummaryRequest,
    @UserId() userId: UUID,
  ) {
    return this.dashboardService.getOwnerSummary(userId, getSummaryRequest);
  }

  @Get('/owner/top-services')
  @Roles(RolesEnum.Owner)
  getTopServices(
    @Query() getTopServicesRequest: GetTopServicesRequest,
    @UserId() userId: UUID,
  ) {
    return this.dashboardService.getTopServices(userId, getTopServicesRequest);
  }

  @Get('/monthly-revenue')
  @Roles(RolesEnum.Owner)
  getMonthlyRevenue(
    @Query() getMonthlyRevenueRequest: GetMonthlyRevenueRequest,
    @UserId() userId: UUID,
  ) {
    return this.dashboardService.getMonthlyRevenue(
      userId,
      getMonthlyRevenueRequest,
    );
  }

  @Get('/branches')
  @Roles(RolesEnum.Owner)
  getBranchesOverview(@UserId() userId: UUID) {
    return this.dashboardService.getBranchesOverview(userId);
  }
}
