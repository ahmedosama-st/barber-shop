import { Module } from '@nestjs/common';
import { ShopService } from './services/shop.service';
import { CategoryService } from './services/category.service';
import { ShopController } from './controllers/shop.controller';
import { CategoryController } from './controllers/category.controller';
import { ShopEntity } from './entities/shop.entity';
import { CategoryEntity } from './entities/category.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommonModule } from '@common/common.module';

@Module({
  imports: [TypeOrmModule.forFeature([ShopEntity, CategoryEntity]), CommonModule],
  providers: [ShopService, CategoryService],
  controllers: [ShopController, CategoryController],
  exports: [ShopService, CategoryService],
})
export class ShopModule {}
