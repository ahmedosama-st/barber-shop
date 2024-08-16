import { Module } from '@nestjs/common';
import { ShopService } from './shop.service';
import { ShopController } from './shop.controller';
import { ShopEntity } from './entity/shop.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServiceEntity } from './entity/service.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ShopEntity,ServiceEntity])],
  providers: [ShopService],
  controllers: [ShopController]
})
export class ShopModule { }
