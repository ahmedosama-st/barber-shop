import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { BranchService } from '@modules/branch/services/branch.service';
import { UUID } from '@common/types/uuid.type';
import { ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { ValidateLimitParameter } from '@common/pipes/valdiate-limit-parameter.validation';
import { ValidateOffsetParameter } from '@common/pipes/validate-offset-parameter.validation';
import { FilterBranchesRequest } from '@modules/branch/requests/filter-branches.request';
import { UserId } from '@/decorators/user-id.decorator';
import { Public } from '@/decorators/public.decorator';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { UpdateBranchServicesRequest } from '@modules/branch/requests/update-branch-services.request';
import { UpdateBranchWorkingHoursRequest } from '@modules/branch/requests/update-branch-working-hours.request';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { WorkingHourExclusionDto } from '@modules/working-hours/dtos/working-hour-exclusion.dto';

@Controller('branches')
export class BranchController {
  constructor(private readonly branchService: BranchService) {}

  @Get(':branchId')
  @ApiResponse({ status: HttpStatus.OK, type: BranchDto })
  @ApiBearerAuth()
  @Public()
  async findById(
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
    @UserId() userId?: UUID,
  ): Promise<BranchDto> {
    return this.branchService.findById(branchId, userId);
  }

  @Post(':branchId/services/')
  async updateBranchServices(
    @Param('branchId') branchId: UUID,
    @Body() updateBranchServicesRequest: UpdateBranchServicesRequest,
  ) {
    return this.branchService.updateBranchServices(
      branchId,
      updateBranchServicesRequest,
    );
  }

  @Get(':branchId/working-hours')
  @ApiResponse({ status: HttpStatus.OK, type: [WorkingHourDto] })
  @ApiBearerAuth()
  async findBranchWorkingHours(
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
  ): Promise<WorkingHourDto[]> {
    return this.branchService.findBranchWorkingHours(branchId);
  }

  @Get(':branchId/working-hours/exclusions')
  @ApiResponse({ status: HttpStatus.OK, type: [WorkingHourExclusionDto] })
  @ApiBearerAuth()
  async findBranchWorkingHourExclusions(
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
  ): Promise<WorkingHourExclusionDto[]> {
    return this.branchService.findBranchWorkingHourExclusions(branchId);
  }

  @Post(':branchId/working-hours/')
  async updateBranchWorkingHours(
    @Param('branchId') branchId: UUID,
    @Body() updateBranchWorkingHoursRequest: UpdateBranchWorkingHoursRequest,
  ) {
    return this.branchService.updateBranchWorkingHours(
      branchId,
      updateBranchWorkingHoursRequest,
    );
  }

  @Get(':branchId/services')
  @ApiResponse({ status: HttpStatus.OK, type: [BranchDto] })
  @ApiBearerAuth()
  async findServicesByBranchId(
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
  ): Promise<ServiceDto[]> {
    return this.branchService.findServicesByBranchId(branchId);
  }

  @Get()
  @Public()
  @ApiResponse({ status: HttpStatus.OK, type: [BranchDto] })
  @ApiBearerAuth()
  async findAll(
    @Query() filters: FilterBranchesRequest,
    @Query('limit', new ValidateLimitParameter()) limit: number = 10,
    @Query('offset', new ValidateOffsetParameter()) offset: number = 0,
    @UserId() userId?: UUID,
  ): Promise<BranchDto[]> {
    return this.branchService.findAll(filters, limit, offset, userId);
  }
}
