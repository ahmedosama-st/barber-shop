import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { UUID } from '@common/types/uuid.type';
import { GetBarberScheduleRequest } from '@modules/barber/requests/get-barber-schedule.request';
import { BarberService } from '@modules/barber/services/barber.service';
import { BarberId } from '@/decorators/barber-id.decorator';
import { UpdateShiftRequest } from '@modules/barber/requests/update-shift.request';
import { UpdateStatusRequest } from '@modules/barber/requests/update-status.request';

@Controller('barbers')
export class BarberController {
  constructor(private readonly barberService: BarberService) {}

  async updateStatus(
    @BarberId() barberId: UUID,
    @Body() updateStatusRequest: UpdateStatusRequest,
  ) {
    return this.barberService.updateStatus(barberId);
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
