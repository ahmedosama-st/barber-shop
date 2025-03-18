import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';

export const BarberId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();

    if (!request.user.barberId) {
      throw new BadRequestException('Unauthorized');
    }

    return request.user.barberId;
  },
);
