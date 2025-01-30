import { Module } from '@nestjs/common';
import { UserEntity } from './entities/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserService } from './services/user.service';
import { UserController } from './controllers/user.controller';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { CommonModule } from '@common/common.module';
import { BranchModule } from '@modules/branch/branch.module';
import { BarberEntity } from '@modules/user/entities/barber.entity';
import { BarberSpecializationEntity } from '@modules/user/entities/barber-specialization.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      BarberEntity,
      BarberSpecializationEntity,
    ]),
    CommonModule,
    BranchModule,
  ],
  providers: [UserService, UserMapper],
  controllers: [UserController],
  exports: [UserService],
})
export class UserModule {}
