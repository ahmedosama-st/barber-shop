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
import { ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { Roles } from '@/decorators/roles.decorator';
import { RolesEnum } from '@common/enums/roles.enum';

@Controller('shops/:shopId/branches')
export class ShopBranchController {
  constructor(private readonly branchService: BranchService) {}
  @Post()
  @ApiResponse({ status: HttpStatus.CREATED, type: BranchDto })
  @ApiBearerAuth()
  @Roles(RolesEnum.Admin)
  async create(
    @Param('shopId', ParseUUIDPipe) shopId: UUID,
    @Body() createBranchRequest: CreateBranchRequest,
  ): Promise<BranchDto> {
    return this.branchService.create(shopId, createBranchRequest);
  }

  @Put(':branchId')
  @ApiBearerAuth()
  @ApiResponse({ status: HttpStatus.OK, type: BranchDto })
  @Roles(RolesEnum.Admin, RolesEnum.Owner, RolesEnum.Manager)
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
  @Roles(RolesEnum.Admin, RolesEnum.Owner)
  async delete(
    @Param('shopId', ParseUUIDPipe) shopId: UUID,
    @Param('branchId', ParseUUIDPipe) branchId: UUID,
  ): Promise<void> {
    return this.branchService.delete(shopId, branchId);
  }

  @Get()
  @ApiResponse({ status: HttpStatus.OK, type: [BranchDto] })
  @ApiBearerAuth()
  async findBranchesByShopId(
    @Param('shopId', ParseUUIDPipe) shopId: UUID,
  ): Promise<BranchDto[]> {
    return this.branchService.findBranchesByShopId(shopId);
  }
}
