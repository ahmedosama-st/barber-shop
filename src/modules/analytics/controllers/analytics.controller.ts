import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  Res,
} from '@nestjs/common';
import { AnalyticsService } from '@modules/analytics/services/analytics.service';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';
import { DateRangeQuery } from '@common/requests/date-range.query';
import { UUID } from '@common/types/uuid.type';
import { InvoiceBreakdownResponse } from '@modules/analytics/responses/invoice-breakdown.response';
import { Response } from 'express';
import { Public } from '@/decorators/public.decorator';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('summary')
  @Roles(RolesEnum.Admin, RolesEnum.Owner)
  getSummary(@Query() getAnalyticsSummaryRequest: DateRangeQuery) {
    return this.analyticsService.summary(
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
    return this.analyticsService.branchFinance(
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
    return this.analyticsService.barberAnalytics(
      barberId,
      getBarberAnalyticsRequest,
    );
  }

  @Get('barber')
  @Roles(RolesEnum.Barber)
  getAllBarbersAnalytics(@Query() getBarberAnalyticsRequest: DateRangeQuery) {
    return this.analyticsService.barberAnalytics(
      undefined,
      getBarberAnalyticsRequest,
    );
  }

  @Get('invoice-breakdown/:branchId')
  @Roles(RolesEnum.Admin, RolesEnum.Owner)
  calculateInvoiceBreakdown(
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
    @Query()
    dateRange: DateRangeQuery,
  ): Promise<InvoiceBreakdownResponse> {
    return this.analyticsService.calculateInvoiceBreakdown(branchId, dateRange);
  }

  @Get('invoice-breakdown/:branchId/pdf')
  @Public()
  async getInvoiceBreakdownPdf(
    @Param('branchId') branchId: UUID,
    @Query() dateRange: DateRangeQuery,
    @Res() res: Response,
  ) {
    const breakdown = await this.analyticsService.calculateInvoiceBreakdown(
      branchId,
      dateRange,
    );

    const pdfStream =
      await this.analyticsService.exportInvoiceBreakdownToPdf(breakdown);

    res.setHeader(
      'Content-disposition',
      `attachment; filename=invoice-${dateRange.from}-${dateRange.to}.pdf`,
    );
    res.setHeader('Content-type', 'application/pdf');

    pdfStream.pipe(res);
  }
}
