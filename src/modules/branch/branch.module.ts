import { Module } from '@nestjs/common';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { CommonModule } from '@common/common.module';
import { BranchService } from '@modules/branch/services/branch.service';
import { BranchController } from '@modules/branch/controllers/branch.controller';
import { ShopService } from '@modules/shop/services/shop.service';
import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { WorkingHoursService } from '@modules/working-hours/services/working-hours.service';
import { ServiceService } from '@modules/service/services/service.service';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { ShopBranchController } from '@modules/branch/controllers/shop-branch.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BranchEntity,
      ShopEntity,
      ServiceEntity,
      WorkingHourEntity,
    ]),
    CommonModule,
  ],
  providers: [
    BranchService,
    ShopService,
    WorkingHoursService,
    ServiceService,
    BranchMapper,
    ShopMapper,
    ServiceMapper,
    WorkingHourMapper,
  ],
  controllers: [BranchController, ShopBranchController],
  exports: [BranchMapper, BranchService],
})
export class BranchModule {}
