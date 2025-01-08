import { Module } from '@nestjs/common';
import { ShopService } from './services/shop.service';
import { ShopController } from './controllers/shop.controller';
import { ShopEntity } from './entities/shop.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { LoggerService } from '@common/logger.service';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';

@Module({
  imports: [TypeOrmModule.forFeature([ShopEntity])],
  providers: [ShopService, ShopMapper, ServiceMapper, LoggerService],
  controllers: [ShopController],
})
export class ShopModule {}
