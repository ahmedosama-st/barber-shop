import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';
import { Roles } from '@common/enums/roles.enum';

export const BarberUserId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();

    if (!request.user.id || request.user.userType !== Roles.Barber) {
      throw new BadRequestException('Unauthorized');
    }

    return request.user.id;
  },
);
