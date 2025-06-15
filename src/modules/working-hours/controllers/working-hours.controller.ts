import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { WorkingHoursService } from '@modules/working-hours/services/working-hours.service';
import { CreateWorkingHourRequest } from '@modules/working-hours/requests/create-working-hour.request';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { UUID } from '@common/types/uuid.type';
import { ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateWorkingHoursExclusionRequest } from '@modules/branch/requests/create-working-hours-exclusion.request';

@Controller('working-hours')
@ApiTags('working-hours')
export class WorkingHoursController {
  constructor(private readonly workingHoursService: WorkingHoursService) {}

  @Post()
  @ApiResponse({ status: HttpStatus.CREATED, type: WorkingHourDto })
  async create(
    @Body() createWorkingHourRequest: CreateWorkingHourRequest,
  ): Promise<WorkingHourDto> {
    return this.workingHoursService.create(createWorkingHourRequest);
  }

  @Post('/exclusions')
  async createWorkingHourExclusion(
    @Body()
    createWorkingHoursExclusionRequest: CreateWorkingHoursExclusionRequest,
  ) {
    return this.workingHoursService.createWorkingHourExclusion(
      createWorkingHoursExclusionRequest,
    );
  }
  @Delete(':workingHourId')
  @ApiResponse({ status: HttpStatus.NO_CONTENT })
  async delete(
    @Param('workingHourId', ParseUUIDPipe) workingHourId: UUID,
  ): Promise<void> {
    return this.workingHoursService.delete(workingHourId);
  }

  @Get(':workingHourId')
  @ApiResponse({ status: HttpStatus.OK, type: WorkingHourDto })
  async findById(
    @Param('workingHourId', ParseUUIDPipe) workingHourId: UUID,
  ): Promise<WorkingHourDto> {
    return this.workingHoursService.findById(workingHourId);
  }

  @Get()
  @ApiResponse({ status: HttpStatus.OK, type: [WorkingHourDto] })
  async findAll(): Promise<WorkingHourDto[]> {
    return this.workingHoursService.findAll();
  }
}
