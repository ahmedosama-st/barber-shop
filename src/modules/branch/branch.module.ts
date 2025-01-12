import { Module } from '@nestjs/common';
import { BranchService } from './services/Branch.service';
import { BranchController } from './controllers/Branch.controller';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';

@Module({
  providers: [BranchService, BranchMapper, ShopMapper, ServiceMapper],
  controllers: [BranchController],
})
export class BranchModule {}
