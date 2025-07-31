import { Body, Controller, Post } from '@nestjs/common';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';
import { DashboardService } from '@modules/dashboard/services/dashboard.service';
import { FilterBarbersRequest } from '@modules/dashboard/requests/filter-barbers.request';

@Controller('dashboard')
@Roles(RolesEnum.Admin)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Post('/barbers')
  getBarbers(@Body() filterBarbersRequest: FilterBarbersRequest) {
    return this.dashboardService.getBarbers(filterBarbersRequest);
  }
}
