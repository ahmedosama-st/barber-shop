import { Controller, Get, Param, Query } from '@nestjs/common';
import { AnalyticsService } from '@modules/analytics/services/analytics.service';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';
import { DateRangeQuery } from '@common/requests/date-range.query';
import { UUID } from '@common/types/uuid.type';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly statisticsService: AnalyticsService) {}

  @Get('summary')
  @Roles(RolesEnum.Admin, RolesEnum.Owner)
  getSummary(@Query() getAnalyticsSummaryRequest: DateRangeQuery) {
    return this.statisticsService.summary(
      getAnalyticsSummaryRequest.from.toDateString(),
      getAnalyticsSummaryRequest.to.toDateString(),
    );
  }

  @Get('barber/:barberId')
  @Roles(RolesEnum.Barber, RolesEnum.Admin)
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
  @Roles(RolesEnum.Barber, RolesEnum.Admin)
  getAllBarbersAnalytics(@Query() getBarberAnalyticsRequest: DateRangeQuery) {
    return this.statisticsService.barberAnalytics(
      undefined,
      getBarberAnalyticsRequest,
    );
  }
}
