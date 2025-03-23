import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { UUID } from '@common/types/uuid.type';
import { GetBarberScheduleRequest } from '@modules/barber/requests/get-barber-schedule.request';
import { BarberService } from '@modules/barber/services/barber.service';
import { BarberId } from '@/decorators/barber-id.decorator';
import { UpdateShiftRequest } from '@modules/barber/requests/update-shift.request';
import { BarberVacationRequest } from '@modules/barber/requests/barber-vacation.request';

@Controller('barbers')
export class BarberController {
  constructor(private readonly barberService: BarberService) {}

  @Get('/vacation')
  async applyForVacation(
    @BarberId() barberId: UUID,
    @Query() barberVacationRequest: BarberVacationRequest,
  ) {
    return this.barberService.applyForVacation(barberId, barberVacationRequest);
  }

  @Post('/:barberId/schedule')
  @ApiBearerAuth()
  getSchedule(
    @Param('barberId', ParseUUIDPipe) barberId: UUID,
    @Body() getBarberScheduleRequest: GetBarberScheduleRequest,
  ) {
    return this.barberService.getSchedule(barberId, getBarberScheduleRequest);
  }

  @Get('shift')
  async getShift(@BarberId() barberId: UUID) {
    return this.barberService.getShift(barberId);
  }

  @Put('shift')
  async updateShift(
    @BarberId() barberId: UUID,
    @Body() updateShiftRequest: UpdateShiftRequest,
  ) {
    return this.barberService.updateShift(barberId, updateShiftRequest);
  }
}
