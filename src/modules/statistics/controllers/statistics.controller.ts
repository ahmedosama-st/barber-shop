import { Controller, Get } from '@nestjs/common';
import { StatisticsService } from '@modules/statistics/services/statistics.service';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';

@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('counts')
  @Roles(RolesEnum.Admin, RolesEnum.Owner)
  getBarberCounts() {
    return this.statisticsService.getCounts();
  }
}
