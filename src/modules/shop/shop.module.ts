import { Module } from '@nestjs/common';
import { ShopService } from './services/shop.service';
import { ShopController } from './controllers/shop.controller';
import { ShopEntity } from './entities/shop.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { CommonModule } from '@common/common.module';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';

@Module({
  imports: [TypeOrmModule.forFeature([ShopEntity]), CommonModule],
  providers: [
    ShopService,
    ShopMapper,
    BranchMapper,
    WorkingHourMapper,
    ServiceMapper,
  ],
  controllers: [ShopController],
  exports: [ShopMapper, ShopService],
})
export class ShopModule {}
