import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { jwtConstants } from '@common/constants';
import { CommonModule } from '@common/common.module';
import { UserModule } from '@modules/user/user.module';
import { SharedModule } from '@modules/shared/shared.module';
import { AuthService } from '@modules/auth/services/auth.service';
import { RefreshTokenStrategy } from '@modules/auth/strategies/refreshToken.strategy';
import { AccessTokenStrategy } from '@modules/auth/strategies/accessToken.strategy';
import { AuthController } from '@modules/auth/controllers/auth.controller';
import { GuestController } from '@modules/auth/controllers/guest.controller';
import { GuestService } from '@modules/auth/services/guest.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserDeviceTokenEntity } from '@modules/user/entities/user-device-token.entity';
import { BarberModule } from '@modules/barber/barber.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserDeviceTokenEntity]),
    UserModule,
    SharedModule,
    JwtModule.register({
      secret: jwtConstants.secretAccess,
      signOptions: { expiresIn: jwtConstants.expiresInAccess },
    }),
    CommonModule,
    BarberModule,
  ],
  providers: [
    AuthService,
    RefreshTokenStrategy,
    AccessTokenStrategy,
    GuestService,
  ],
  controllers: [AuthController, GuestController],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
