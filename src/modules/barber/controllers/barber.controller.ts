import { BarberId } from '@/decorators/barber-id.decorator';
import { UUID } from '@common/types/uuid.type';
import { CreateBarberRequest } from '@modules/barber/requests/create-barber.request';
import { GetBarberScheduleRequest } from '@modules/barber/requests/get-barber-schedule.request';
import { BarberService } from '@modules/barber/services/barber.service';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BarberVacationRequest } from '../requests/barber-vacation.request';
import { RolesEnum } from '@common/enums/roles.enum';
import { Roles } from '@/decorators/roles.decorator';
import { UpdateBarberRequest } from '@modules/barber/requests/update-barber.request';
import { Public } from '@/decorators/public.decorator';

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
  @Public()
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

  @Post('create')
  @Roles(RolesEnum.Admin)
  async create(@Body() createBarberRequest: CreateBarberRequest) {
    return this.barberService.create(createBarberRequest);
  }

  @Get()
  async findAll() {
    return this.barberService.findAll();
  }

  @Delete('/:barberId')
  @Roles(RolesEnum.Admin)
  async delete(@Param('barberId') barberId: UUID) {
    return this.barberService.delete(barberId);
  }

  @Patch('/:barberId')
  @Roles(RolesEnum.Barber, RolesEnum.Manager)
  async update(
    @Param('barberId') barberId: UUID,
    @Body() updateBarberRequest: UpdateBarberRequest,
  ) {
    return this.barberService.update(barberId, updateBarberRequest);
  }
}
