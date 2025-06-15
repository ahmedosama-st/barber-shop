import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { CommonModule } from '@common/common.module';
import { BranchService } from '@modules/branch/services/branch.service';
import { BranchController } from '@modules/branch/controllers/branch.controller';
import { ShopService } from '@modules/shop/services/shop.service';
import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { ServiceService } from '@modules/service/services/service.service';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { ShopBranchController } from '@modules/branch/controllers/shop-branch.controller';
import { WorkingHoursModule } from '@modules/working-hours/working-hours.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([BranchEntity, ShopEntity, ServiceEntity]),
    CommonModule,
    WorkingHoursModule,
  ],
  providers: [BranchService, ShopService, ServiceService],
  controllers: [BranchController, ShopBranchController],
  exports: [BranchService],
})
export class BranchModule {}
