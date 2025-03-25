import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { UUID } from '@common/types/uuid.type';
import { GetBarberScheduleRequest } from '@modules/barber/requests/get-barber-schedule.request';
import { BarberService } from '@modules/barber/services/barber.service';
import { BarberId } from '@/decorators/barber-id.decorator';
import { UpdateShiftRequest } from '@modules/barber/requests/update-shift.request';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { BarberVacationRequest } from '../requests/barber-vacation.request';

@ApiTags('Barbers')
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
  @ApiOperation({
    summary: 'Get the schedule of a barber',
    description: 'Fetches the schedule for a specific barber by their ID.',
  })
  @ApiBearerAuth()
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The schedule of the barber',
    type: Object,
  })
  getSchedule(
    @Param('barberId', ParseUUIDPipe) barberId: UUID,
    @Body() getBarberScheduleRequest: GetBarberScheduleRequest,
  ) {
    return this.barberService.getSchedule(barberId, getBarberScheduleRequest);
  }

  @Get('shift')
  @ApiOperation({
    summary: 'Get shift details for a barber',
    description:
      'Fetches shift details for the currently authenticated barber.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'The shift details of the barber',
    type: [WorkingHourDto],
  })
  async getShift(@BarberId() barberId: UUID) {
    return this.barberService.getShift(barberId);
  }

  @Put('shift')
  @ApiOperation({
    summary: 'Update shift details for a barber',
    description:
      'Allows updating the shift details for the currently authenticated barber.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Shift updated successfully',
    type: Object,
  })
  @ApiBody({
    type: UpdateShiftRequest,
  })
  async updateShift(
    @BarberId() barberId: UUID,
    @Body() updateShiftRequest: UpdateShiftRequest,
  ) {
    return this.barberService.updateShift(barberId, updateShiftRequest);
  }
}
