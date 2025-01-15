import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { BranchService } from '@modules/branch/services/branch.service';
import { PaginatedResults } from '@common/helpers/paginated-results';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { CreateBranchRequest } from '@modules/branch/requests/create-branch.request';
import { UUID } from '@common/types/uuid.type';

@Controller('shops/:shopId/branches')
export class BranchController {
  constructor(private readonly branchService: BranchService) {}

  @Get()
  async findAll(): Promise<PaginatedResults<BranchDto>> {
    return this.branchService.findAll();
  }

  async findById() {}

  @Post()
  async create(
    @Param('shopId') shopId: UUID,
    @Body() createBranchRequest: CreateBranchRequest,
  ) {
    return this.branchService.create(shopId, createBranchRequest);
  }

  async update() {}

  async delete() {}
}
