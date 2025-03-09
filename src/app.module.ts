import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { AuthModule } from '@modules/auth/auth.module';
import { ShopModule } from '@modules/shop/shop.module';
import { UserModule } from '@modules/user/user.module';
import { SharedModule } from '@modules/shared/shared.module';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { AccessTokenGuard } from './guards/accessToken.guard';
import { RoleGuard } from './guards/roles.guard';
import { getPostgresDbConfig } from './database-connection';
import { CommonModule } from '@common/common.module';
import { ServiceModule } from '@modules/service/service.module';
import { BranchModule } from '@modules/branch/branch.module';
import { WorkingHoursModule } from '@modules/working-hours/working-hours.module';
import { BookingModule } from '@modules/booking/booking.module';
import { ScheduleModule } from '@nestjs/schedule';
import { BarberModule } from '@modules/barber/barber.module';
import { ReviewModule } from '@modules/review/review.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { PointsModule } from '@modules/points/points.module';
import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';

@Module({
  imports: [
    SentryModule.forRoot(),
    ConfigModule.forRoot({ isGlobal: true }),
    EventEmitterModule.forRoot(),
    TypeOrmModule.forRootAsync({
      useFactory: async (configService: ConfigService) => {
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
    BookingModule,
    ScheduleModule.forRoot(),
    BarberModule,
    ReviewModule,
    PointsModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_FILTER,
      useClass: SentryGlobalFilter,
    },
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
