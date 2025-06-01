import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { AnalyticsService } from '@modules/analytics/services/analytics.service';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';
import { DateRangeQuery } from '@common/requests/date-range.query';
import { UUID } from '@common/types/uuid.type';
import {
  InvoiceBreakdownRequestDto,
  InvoiceBreakdownResponse,
} from '@modules/analytics/dtos/invoice-breakdown.dto';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly statisticsService: AnalyticsService) {}

  @Get('summary')
  @Roles(RolesEnum.Admin, RolesEnum.Owner)
  getSummary(@Query() getAnalyticsSummaryRequest: DateRangeQuery) {
    return this.statisticsService.summary(
      getAnalyticsSummaryRequest.from,
      getAnalyticsSummaryRequest.to,
    );
  }

  @Get('branches/:branchId/finance')
  @Roles(RolesEnum.Admin)
  getBranchFinance(
    @Param('branchId') branchId: UUID,
    @Query() getBranchFinanceRequest: DateRangeQuery,
  ) {
    return this.statisticsService.branchFinance(
      branchId,
      getBranchFinanceRequest,
    );
  }

  @Get('barber/:barberId')
  @Roles(RolesEnum.Barber)
  getBarberAnalytics(
    @Param('barberId') barberId: UUID,
    @Query() getBarberAnalyticsRequest: DateRangeQuery,
  ) {
    return this.statisticsService.barberAnalytics(
      barberId,
      getBarberAnalyticsRequest,
    );
  }

  @Get('barber')
  @Roles(RolesEnum.Barber)
  getAllBarbersAnalytics(@Query() getBarberAnalyticsRequest: DateRangeQuery) {
    return this.statisticsService.barberAnalytics(
      undefined,
      getBarberAnalyticsRequest,
    );
  }

  @Post('invoice-breakdown')
  @Roles(RolesEnum.Admin, RolesEnum.Owner)
  calculateInvoiceBreakdown(
    @Body() invoiceBreakdownRequest: InvoiceBreakdownRequestDto,
  ): Promise<InvoiceBreakdownResponse> {
    return this.statisticsService.calculateInvoiceBreakdown(
      invoiceBreakdownRequest,
    );
  }
}
