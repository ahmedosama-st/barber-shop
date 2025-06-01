import {
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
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
