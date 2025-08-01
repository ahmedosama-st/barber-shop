import {
  BadRequestException,
  Controller,
  Get,
  HttpStatus,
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
import { ApiOperation, ApiParam, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { BarberStatsQuery } from '@modules/analytics/dtos/barber-stats.query';
import { DailyTransactionsResponse } from '@modules/analytics/responses/daily-transactions.response';
import { DailySummaryQuery } from '@modules/analytics/dtos/daily-summary.query';
import { DailySummaryResponse } from '@modules/analytics/responses/daily-summary.response';
import dayjs from 'dayjs';
import { User } from '@/decorators/current-user.decorator';
import { UserDto } from '@modules/user/dto/user.dto';

@Controller()
export class AnalyticsController {
  constructor(private readonly statisticsService: AnalyticsService) {}

  @Get('analytics/summary')
  @Roles(RolesEnum.Admin, RolesEnum.Barber)
  getSummary(@Query() getAnalyticsSummaryRequest: DateRangeQuery) {
    return this.statisticsService.summary(
      dayjs(getAnalyticsSummaryRequest.from).format('YYYY-MM-DD'),
      dayjs(getAnalyticsSummaryRequest.to).format('YYYY-MM-DD'),
    );
  }

  @Get('analytics/branches/:branchId/finance')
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

  @Get('analytics/:barberId/stats')
  @ApiOperation({
    summary: 'Get barber statistics',
    description:
      'Fetches statistics for a specific barber by their ID, grouped by day, week, or month.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The barber statistics',
  })
  @Roles(RolesEnum.Barber, RolesEnum.Admin)
  async getBarberStats(
    @Param('barberId', ParseUUIDPipe) barberId: UUID,
    @Query() query: BarberStatsQuery,
  ) {
    return this.statisticsService.getBarberStats(barberId, query);
  }

  @Get('analytics/invoice-breakdown/:branchId')
  @Roles(RolesEnum.Admin, RolesEnum.Owner)
  calculateInvoiceBreakdown(
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
    @Query()
    dateRange: DateRangeQuery,
  ): Promise<InvoiceBreakdownResponse> {
    return this.statisticsService.calculateInvoiceBreakdown(
      branchId,
      dateRange,
    );
  }

  @Get('analytics/invoice-breakdown/:branchId/pdf')
  @Roles(RolesEnum.Admin)
  async getInvoiceBreakdownPdf(
    @Param('branchId') branchId: UUID,
    @Query() dateRange: DateRangeQuery,
    @Res() res: Response,
  ) {
    const breakdown = await this.statisticsService.calculateInvoiceBreakdown(
      branchId,
      dateRange,
    );

    const pdfStream =
      await this.statisticsService.exportInvoiceBreakdownToPdf(breakdown);

    res.setHeader(
      'Content-disposition',
      `attachment; filename=invoice-${dateRange.from}-${dateRange.to}.pdf`,
    );
    res.setHeader('Content-type', 'application/pdf');

    pdfStream.pipe(res);
  }

  @Get('api/transactions/day/:date')
  @ApiOperation({
    summary: 'Get daily transactions',
    description:
      'Retrieves detailed transaction information for a specific day',
  })
  @ApiParam({
    name: 'date',
    description: 'Date in YYYY-MM-DD format',
    example: '2023-01-01',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid date format or future date',
  })
  @Roles(RolesEnum.Admin, RolesEnum.Owner)
  async getDailyTransactions(
    @Param('date') date: string,
    @User() user: UserDto,
  ): Promise<DailyTransactionsResponse> {
    if (!dayjs(date, 'YYYY-MM-DD', true).isValid()) {
      throw new BadRequestException('Invalid date format. Use YYYY-MM-DD');
    }

    if (dayjs(date).isAfter(dayjs(), 'day')) {
      throw new BadRequestException('Future dates are not allowed');
    }

    return this.statisticsService.getDailyTransactions(date, user);
  }

  @Get('owner/transactions/daily-summary')
  @ApiOperation({
    summary: 'Get daily transaction summaries',
    description: 'Retrieves transactions grouped by day with pagination and filtering options',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Daily transaction summaries retrieved successfully',
    type: DailySummaryResponse,
  })
  @ApiQuery({ name: 'from_date', required: false, type: String, description: 'Start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'to_date', required: false, type: String, description: 'End date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'branch_id', required: false, type: String, description: 'Branch ID for filtering' })
  @ApiQuery({ name: 'employee_id', required: false, type: String, description: 'Employee (barber) ID for filtering' })
  @ApiQuery({ name: 'service_id', required: false, type: String, description: 'Service ID for filtering' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number for pagination' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Number of items per page' })
  @Roles(RolesEnum.Owner, RolesEnum.Admin)
  async getDailyTransactionSummaries(
    @Query() query: DailySummaryQuery,
    @User() user: UserDto,
  ): Promise<DailySummaryResponse> {
    return this.statisticsService.getDailyTransactionSummaries(query, user);
  }
}
