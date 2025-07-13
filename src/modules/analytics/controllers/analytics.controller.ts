import {
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { AnalyticsService } from '@modules/analytics/services/analytics.service';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';
import { DateRangeQuery } from '@common/requests/date-range.query';
import { UUID } from '@common/types/uuid.type';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BarberStatsQuery } from '@modules/analytics/dtos/barber-stats.query';
import dayjs from 'dayjs';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly statisticsService: AnalyticsService) {}

  @Get('summary')
  @Roles(RolesEnum.Admin, RolesEnum.Barber)
  getSummary(@Query() getAnalyticsSummaryRequest: DateRangeQuery) {
    return this.statisticsService.summary(
      dayjs(getAnalyticsSummaryRequest.from).format('YYYY-MM-DD'),
      dayjs(getAnalyticsSummaryRequest.to).format('YYYY-MM-DD'),
    );
  }

  @Get('/:barberId/stats')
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
}
