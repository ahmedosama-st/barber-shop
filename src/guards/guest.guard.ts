import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { chain } from 'lodash';

@Injectable()
export class GuestGuard extends AuthGuard('jwt') implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const token = chain(request.rawHeaders)
      .find((header) => header.startsWith('Bearer '))
      .split(' ')
      .at(1)
      .first()
      .value();

    return !token || token === 'null';
  }
}
