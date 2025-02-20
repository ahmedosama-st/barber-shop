import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { UUID } from '@common/types/uuid.type';
import { GetBarberScheduleRequest } from '@modules/barber/requests/get-barber-schedule.request';
import { BarberService } from '@modules/barber/services/barber.service';
import { Public } from '@/decorators/public.decorator';

@Controller('barbers')
export class BarberController {
  constructor(private readonly barberService: BarberService) {}

  @Post('/:barberId/schedule')
  @Public()
  @ApiBearerAuth()
  getSchedule(
    @Param('barberId') barberId: UUID,
    @Body() getBarberScheduleRequest: GetBarberScheduleRequest,
  ) {
    return this.barberService.getSchedule(barberId, getBarberScheduleRequest);
  }

  @Get('/:barberId')
  async findOne(@Param('barberId', ParseUUIDPipe) barberId: UUID) {
    return this.barberService.findById(barberId);
  }
}
