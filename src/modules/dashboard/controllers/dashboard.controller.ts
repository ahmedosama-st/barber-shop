import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';
import { DashboardService } from '@modules/dashboard/services/dashboard.service';
import { FilterBarbersRequest } from '@modules/dashboard/requests/filter-barbers.request';
import { GetFinancialReportsRequest } from '@modules/dashboard/requests/get-financial-reports.request';
import { UserId } from '@/decorators/user-id.decorator';
import { UUID } from '@common/types/uuid.type';
import { GetSummaryRequest } from '@modules/dashboard/requests/get-summary.request';
import { GetTopServicesRequest } from '@modules/dashboard/requests/get-top-services.request';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Post('/barbers')
  @Roles(RolesEnum.Admin)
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
}
