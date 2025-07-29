import { Module } from '@nestjs/common';
import { UserEntity } from './entities/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserService } from './services/user.service';
import { UserController } from './controllers/user.controller';
import { CommonModule } from '@common/common.module';
import { BranchModule } from '@modules/branch/branch.module';
import { ShopModule } from '@modules/shop/shop.module';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { UserDeviceTokenEntity } from '@modules/user/entities/user-device-token.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity, PointsEntity, UserDeviceTokenEntity]),
    CommonModule,
    BranchModule,
    ShopModule,
  ],
  providers: [UserService],
  controllers: [UserController],
  exports: [UserService],
})
export class UserModule {}
