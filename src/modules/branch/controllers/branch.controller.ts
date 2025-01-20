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
} from '@nestjs/common';
import { BranchService } from '@modules/branch/services/branch.service';
import { CreateBranchRequest } from '@modules/branch/requests/create-branch.request';
import { UUID } from '@common/types/uuid.type';
import { UpdateBranchRequest } from '@modules/branch/requests/update-branch.request';

@Controller('shops/:shopId/branches')
export class BranchController {
  constructor(private readonly branchService: BranchService) {}

  @Get(':branchId')
  async findById(@Param('branchId', ParseUUIDPipe) branchId: UUID) {
    return this.branchService.findById(branchId);
  }

  @Post()
  async create(
    @Param('shopId', ParseUUIDPipe) shopId: UUID,
    @Body() createBranchRequest: CreateBranchRequest,
  ) {
    return this.branchService.create(shopId, createBranchRequest);
  }

  @Put(':branchId')
  async update(
    @Param('shopId', ParseUUIDPipe) shopId: UUID,
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
    @Body() updateBranchRequest: UpdateBranchRequest,
  ) {
    return this.branchService.update(shopId, branchId, updateBranchRequest);
  }

  @Delete(':branchId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param('shopId', ParseUUIDPipe) shopId: UUID,
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
  ) {
    return this.branchService.delete(shopId, branchId);
  }
}
