import { Controller, Get, Query } from '@nestjs/common';
import { StatisticsService } from '@modules/statistics/services/statistics.service';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';
import { GetStatisticsQuery } from '@modules/statistics/requests/get-statistics.query';

@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('counts')
  @Roles(RolesEnum.Admin, RolesEnum.Owner)
  getBarberCounts(@Query() getStatisticsQuery: GetStatisticsQuery) {
    return this.statisticsService.getCounts(
      getStatisticsQuery.from,
      getStatisticsQuery.to,
    );
  }
}
