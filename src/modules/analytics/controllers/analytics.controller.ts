import { Controller, Get, Query } from '@nestjs/common';
import { AnalyticsService } from '@modules/analytics/services/analytics.service';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';
import { GetAnalyticsSummaryRequest } from '@modules/analytics/requests/get-analytics-summary.request';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly statisticsService: AnalyticsService) {}

  @Get('summary')
  @Roles(RolesEnum.Admin, RolesEnum.Owner)
  getSummary(@Query() getAnalyticsSummaryRequest: GetAnalyticsSummaryRequest) {
    return this.statisticsService.summary(
      getAnalyticsSummaryRequest.from,
      getAnalyticsSummaryRequest.to,
    );
  }
}
