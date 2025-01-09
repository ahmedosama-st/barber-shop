import { Module } from '@nestjs/common';
import { ShopService } from './services/shop.service';
import { ShopController } from './controllers/shop.controller';
import { ShopEntity } from './entities/shop.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';
import { CommonModule } from '@common/common.module';

@Module({
  imports: [TypeOrmModule.forFeature([ShopEntity]), CommonModule],
  providers: [ShopService, ShopMapper, ServiceMapper],
  controllers: [ShopController],
})
export class ShopModule {}
