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
import { RolesEnum } from '@common/enums/roles.enum';
import { Roles } from '@/decorators/roles.decorator';
import { UpdateBarberRequest } from '@modules/barber/requests/update-barber.request';
import { Public } from '@/decorators/public.decorator';
import { WorkingHourExclusionDto } from '@modules/working-hours/dtos/working-hour-exclusion.dto';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { UpdateBarberWorkingHoursRequest } from '@modules/barber/requests/update-barber-working-hours.request';
import { BarberSpecializationDto } from '@modules/barber/dtos/barber-specialization.dto';
import { BarberVacationRequest } from '@modules/barber/requests/barber-vacation.request';
import { UpdateBarberSpecializationRequest } from '@modules/barber/requests/update-barber-specialization.request';
import { GetNextAvailableDateRequest } from '@modules/barber/requests/get-next-available-date.request';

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

  @Get(':barberId/working-hours')
  @ApiResponse({ status: HttpStatus.OK, type: [WorkingHourDto] })
  @ApiBearerAuth()
  async findBarberWorkingHours(
    @Param('barberId', ParseUUIDPipe) barberId: UUID,
  ): Promise<WorkingHourDto[]> {
    return this.barberService.findBarberWorkingHours(barberId);
  }

  @Get(':barberId/working-hours/exclusions')
  @ApiResponse({ status: HttpStatus.OK, type: [WorkingHourExclusionDto] })
  @ApiBearerAuth()
  async findBarberWorkingHourExclusions(
    @Param('barberId', ParseUUIDPipe) barberId: UUID,
  ): Promise<WorkingHourExclusionDto[]> {
    return this.barberService.findBarberWorkingHourExclusions(barberId);
  }

  @Post(':barberId/working-hours/')
  async updateBarberWorkingHours(
    @Param('barberId') barberId: UUID,
    @Body() updateBarberWorkingHoursRequest: UpdateBarberWorkingHoursRequest,
  ) {
    return this.barberService.updateBarberWorkingHours(
      barberId,
      updateBarberWorkingHoursRequest,
    );
  }

  @Get(':barberId/specialization')
  @ApiResponse({ status: HttpStatus.OK, type: [BarberDto] })
  @ApiBearerAuth()
  async findServicesByBarberId(
    @Param('barberId', ParseUUIDPipe) barberId: UUID,
  ): Promise<BarberSpecializationDto[]> {
    return this.barberService.findServicesByBarberId(barberId);
  }

  @Post(':barberId/specialization')
  @ApiOperation({
    summary: 'Add or delete specialization for a barber',
    description:
      'Allows adding or deleting specialization for a specific barber.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Specialization successfully added or deleted',
  })
  @ApiBearerAuth()
  async updateBarberSpecialization(
    @Param('barberId', ParseUUIDPipe) barberId: UUID,
    @Body()
    updateBarberSpecializationRequest: UpdateBarberSpecializationRequest,
  ) {
    return this.barberService.updateBarberSpecialization(
      barberId,
      updateBarberSpecializationRequest,
    );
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
    type: [String],
  })
  getSchedule(
    @Param('barberId', ParseUUIDPipe) barberId: UUID,
    @Body() getBarberScheduleRequest: GetBarberScheduleRequest,
  ) {
    return this.barberService.getFormattedAvailableTimeSlots({
      barberId,
      ...getBarberScheduleRequest,
    });
  }

  @Post(':barberId/next-available')
  async getNextAvailable(
    @Param('barberId', ParseUUIDPipe) barberId: UUID,
    @Body() getNextAvailableDateRequest: GetNextAvailableDateRequest,
  ): Promise<{ nextAvailable: string | null }> {
    const nextAvailable = await this.barberService.getNextAvailableSlot(
      barberId,
      getNextAvailableDateRequest.duration,
      getNextAvailableDateRequest.branchId,
    );

    return { nextAvailable };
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
  @Roles(RolesEnum.Admin, RolesEnum.Barber, RolesEnum.Manager)
  async update(
    @Param('barberId') barberId: UUID,
    @Body() updateBarberRequest: UpdateBarberRequest,
  ) {
    return this.barberService.update(barberId, updateBarberRequest);
  }
}
