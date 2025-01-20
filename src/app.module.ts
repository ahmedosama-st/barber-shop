import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { AuthModule } from '@modules/auth/auth.module';
import { ShopModule } from '@modules/shop/shop.module';
import { UserModule } from '@modules/user/user.module';
import { SharedModule } from '@modules/shared/shared.module';
import { APP_GUARD } from '@nestjs/core';
import { AccessTokenGuard } from './guards/accessToken.guard';
import { RoleGuard } from './guards/roles.guard';
import {
  getLocalPostgresDbConfig,
  getPostgresDbConfig,
} from './database-connection';
import { CommonModule } from '@common/common.module';
import { ServiceModule } from '@modules/service/service.module';
import { BranchModule } from '@modules/branch/branch.module';
import { WorkingHoursModule } from './modules/working-hours/working-hours.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      useFactory: async (configService: ConfigService) => {
        if (configService.get<string>('NODE_ENV') === 'local')
          return getLocalPostgresDbConfig(configService) as TypeOrmModule;

        return (await getPostgresDbConfig(
          configService,
        )) as TypeOrmModuleOptions;
      },
      inject: [ConfigService],
    }),
    AuthModule,
    UserModule,
    ShopModule,
    SharedModule,
    CommonModule,
    ServiceModule,
    BranchModule,
    WorkingHoursModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AccessTokenGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RoleGuard,
    },
  ],
})
export class AppModule {}
