import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserModule } from 'src/user/user.module';
import { JwtModule } from '@nestjs/jwt';
import { TwilioModule } from 'src/twilio/twilio.module';

@Module({
  imports: [UserModule,TwilioModule,
    JwtModule.register({
      secret: 'secretKey',
      signOptions: { expiresIn: '24h' }
    })],
  providers: [AuthService],
  controllers: [AuthController]
})
export class AuthModule {}
