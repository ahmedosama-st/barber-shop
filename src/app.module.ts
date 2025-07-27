import { Module } from '@nestjs/common';
import { AuthModule } from '@modules/auth/auth.module';
import { ShopModule } from '@modules/shop/shop.module';
import { UserModule } from '@modules/user/user.module';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { AccessTokenGuard } from './guards/accessToken.guard';
import { RoleGuard } from './guards/roles.guard';
import { CommonModule } from '@common/common.module';
import { ServiceModule } from '@modules/service/service.module';
import { BranchModule } from '@modules/branch/branch.module';
import { WorkingHoursModule } from '@modules/working-hours/working-hours.module';
import { BookingModule } from '@modules/booking/booking.module';
import { BarberModule } from '@modules/barber/barber.module';
import { ReviewModule } from '@modules/review/review.module';
import { PointsModule } from '@modules/points/points.module';
import { SentryGlobalFilter } from '@sentry/nestjs/setup';
import { PaymentModule } from '@modules/payment/payment.module';
import { AnalyticsModule } from '@modules/analytics/analytics.module';
import { DashboardModule } from '@modules/dashboard/dashboard.module';

@Module({
  imports: [
    AuthModule,
    UserModule,
    ShopModule,
    PaymentModule,
    CommonModule,
    ServiceModule,
    BranchModule,
    WorkingHoursModule,
    BookingModule,
    BarberModule,
    ReviewModule,
    PointsModule,
    AnalyticsModule,
    DashboardModule,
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
