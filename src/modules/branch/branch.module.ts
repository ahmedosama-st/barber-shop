import { Module } from '@nestjs/common';
import { BranchService } from '@modules/branch/services/branch.service';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';
import { BranchController } from '@modules/branch/controllers/branch.controller';

@Module({
  providers: [BranchService, BranchMapper, ShopMapper, ServiceMapper],
  controllers: [BranchController],
})
export class BranchModule {}
