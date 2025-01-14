import { Module } from '@nestjs/common';
import { BranchService } from './services/Branch.service';
import { BranchController } from './controllers/Branch.controller';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';

@Module({
  providers: [
    BranchService,
    BranchMapper,
    ShopMapper,
    ServiceMapper,
    WorkingHourMapper,
  ],
  controllers: [BranchController],
})
export class BranchModule {}
