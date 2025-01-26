import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { BranchService } from '@modules/branch/services/branch.service';
import { CreateBranchRequest } from '@modules/branch/requests/create-branch.request';
import { UUID } from '@common/types/uuid.type';
import { UpdateBranchRequest } from '@modules/branch/requests/update-branch.request';
import { ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { ValidateLimitParameter } from '@common/pipes/valdiate-limit-parameter.validation';
import { ValidateOffsetParameter } from '@common/pipes/validate-offset-parameter.validation';
import { FilterBranchesRequest } from '@modules/branch/requests/filter-branches.request';
import { UserId } from '@/decorators/user-id.decorator';

@Controller('shops/:shopId/branches')
export class BranchController {
  constructor(private readonly branchService: BranchService) {}

  @Get(':branchId')
  @ApiResponse({ status: HttpStatus.OK, type: BranchDto })
  @ApiBearerAuth()
  async findById(
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
    @UserId() userId: UUID,
  ): Promise<BranchDto> {
    return this.branchService.findById(branchId, userId);
  }

  @Get()
  @ApiResponse({ status: HttpStatus.OK, type: [BranchDto] })
  @ApiBearerAuth()
  async findAll(
    @Query() filters: FilterBranchesRequest,
    @Query('limit', new ValidateLimitParameter()) limit: number,
    @Query('offset', new ValidateOffsetParameter()) offset: number,
    @UserId() userId: UUID,
  ): Promise<BranchDto[]> {
    return this.branchService.findAll(filters, limit, offset, userId);
  }

  @Post()
  @ApiResponse({ status: HttpStatus.CREATED, type: BranchDto })
  @ApiBearerAuth()
  async create(
    @Param('shopId', ParseUUIDPipe) shopId: UUID,
    @Body() createBranchRequest: CreateBranchRequest,
  ): Promise<BranchDto> {
    return this.branchService.create(shopId, createBranchRequest);
  }

  @Put(':branchId')
  @ApiBearerAuth()
  @ApiResponse({ status: HttpStatus.OK, type: BranchDto })
  async update(
    @Param('shopId', ParseUUIDPipe) shopId: UUID,
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
    @Body() updateBranchRequest: UpdateBranchRequest,
    @UserId() userId: UUID,
  ): Promise<BranchDto> {
    return this.branchService.update(
      shopId,
      branchId,
      updateBranchRequest,
      userId,
    );
  }

  @Delete(':branchId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  async delete(
    @Param('shopId', ParseUUIDPipe) shopId: UUID,
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
  ): Promise<void> {
    return this.branchService.delete(shopId, branchId);
  }
}
