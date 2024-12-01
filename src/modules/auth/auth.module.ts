import { Module } from '@nestjs/common';
import { AuthService } from './services/auth.service';
import { AuthController } from './controllers/auth.controller';
import { UserModule } from '../user/user.module';
import { SharedModule } from '../shared/shared.module';
import { jwtConstants } from 'src/constants/jwt-secret';
import { JwtModule } from '@nestjs/jwt';
import { RefreshTokenStrategy } from './strategies/refreshToken.strategy';
import { AccessTokenStrategy } from './strategies/accessToken.strategy';

@Module({
  imports: [
    UserModule,
    SharedModule,
    JwtModule.register({
      secret: jwtConstants.secretAccess,
      signOptions: { expiresIn: Number(jwtConstants.expiresInAccess) },
    }),
  ],
  providers: [AuthService, RefreshTokenStrategy, AccessTokenStrategy],
  controllers: [AuthController],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
