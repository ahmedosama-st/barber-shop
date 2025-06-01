import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  Res,
} from '@nestjs/common';
import { Response } from 'express';
import { AnalyticsService } from '@modules/analytics/services/analytics.service';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';
import { DateRangeQuery } from '@common/requests/date-range.query';
import { UUID } from '@common/types/uuid.type';
import { InvoiceBreakdownResponse } from '@modules/analytics/responses/invoice-breakdown.response';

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

  @Get('invoice-breakdown/:branchId')
  @Roles(RolesEnum.Admin, RolesEnum.Owner)
  calculateInvoiceBreakdown(
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
  ): Promise<InvoiceBreakdownResponse> {
    return this.statisticsService.calculateInvoiceBreakdown(branchId);
  }

  @Get('invoice-breakdown/:branchId/excel')
  @Roles(RolesEnum.Admin, RolesEnum.Owner)
  async exportInvoiceBreakdownToExcel(
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
    @Res() res: Response,
  ): Promise<void> {
    const result =
      await this.statisticsService.calculateInvoiceBreakdown(branchId);
    const buffer = await this.statisticsService.exportInvoiceBreakdown(result);

    const filename = `invoice-breakdown-${branchId}-${new Date().toISOString().split('T')[0]}.xlsx`;

    res.set({
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    res.send(buffer);
  }
}
