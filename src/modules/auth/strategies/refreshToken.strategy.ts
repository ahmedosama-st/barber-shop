import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { jwtConstants } from '@common/constants';

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: jwtConstants.secretRefresh,
      passReqToCallback: true,
    });
  }

  validate(req: Request, payload: any) {
    if (!req.cookies?.refreshToken) {
      console.log('=>(refreshToken.strategy.ts:23) No refresh token found');
      throw new UnauthorizedException('Unauthorized');
    }

    return payload;
  }
}
