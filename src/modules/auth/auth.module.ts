import { Module } from '@nestjs/common';
import { AuthService } from './services/auth.service';
import { AuthController } from './controllers/auth.controller';
import { UserModule } from '../user/user.module';
import { SharedModule } from '../shared/shared.module';
import { JwtModule } from '@nestjs/jwt';
import { RefreshTokenStrategy } from './strategies/refreshToken.strategy';
import { AccessTokenStrategy } from './strategies/accessToken.strategy';
import { jwtConstants } from '@common/constants';
import { CommonModule } from '@common/common.module';

@Module({
  imports: [
    UserModule,
    SharedModule,
    JwtModule.register({
      secret: jwtConstants.secretAccess,
      signOptions: { expiresIn: jwtConstants.expiresInAccess },
    }),
    CommonModule,
  ],
  providers: [AuthService, RefreshTokenStrategy, AccessTokenStrategy],
  controllers: [AuthController],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
