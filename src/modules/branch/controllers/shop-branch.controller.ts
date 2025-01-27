import {
  Body,
  Controller,
  Delete,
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
import { ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { UserId } from '@/decorators/user-id.decorator';

@Controller('shops/:shopId/branches')
export class ShopBranchController {
  constructor(private readonly branchService: BranchService) {}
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
