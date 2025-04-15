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
import { RolesEnum as Role } from '@common/enums/roles.enum';
import { Roles } from '@/decorators/roles.decorator';

@Controller('shops/:shopId/branches')
export class ShopBranchController {
  constructor(private readonly branchService: BranchService) {}
  @Post()
  @ApiResponse({ status: HttpStatus.CREATED, type: BranchDto })
  @ApiBearerAuth()
  @Roles(Role.Admin)
  async create(
    @Param('shopId', ParseUUIDPipe) shopId: UUID,
    @Body() createBranchRequest: CreateBranchRequest,
  ): Promise<BranchDto> {
    return this.branchService.create(shopId, createBranchRequest);
  }

  @Put(':branchId')
  @ApiBearerAuth()
  @ApiResponse({ status: HttpStatus.OK, type: BranchDto })
  @Roles(Role.Owner, Role.Manager)
  async update(
    @Param('shopId', ParseUUIDPipe) shopId: UUID,
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
    @Body() updateBranchRequest: UpdateBranchRequest,
  ): Promise<BranchDto> {
    return this.branchService.update(shopId, branchId, updateBranchRequest);
  }

  @Delete(':branchId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @Roles(Role.Admin, Role.Owner)
  async delete(
    @Param('shopId', ParseUUIDPipe) shopId: UUID,
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
  ): Promise<void> {
    return this.branchService.delete(shopId, branchId);
  }
}
