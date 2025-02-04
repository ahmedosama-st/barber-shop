import { Module } from '@nestjs/common';
import { UserEntity } from './entities/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserService } from './services/user.service';
import { UserController } from './controllers/user.controller';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { CommonModule } from '@common/common.module';
import { BranchModule } from '@modules/branch/branch.module';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity]), CommonModule, BranchModule],
  providers: [UserService, UserMapper],
  controllers: [UserController],
  exports: [UserService],
})
export class UserModule {}
