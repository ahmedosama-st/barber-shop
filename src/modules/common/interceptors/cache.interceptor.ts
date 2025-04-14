import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CacheService } from '@common/cache.service';
import { instanceToPlain } from 'class-transformer';
import { ms } from '@common/helpers/helper-fns';

@Injectable()
export class CacheInterceptor implements NestInterceptor {
  constructor(private readonly cacheService: CacheService) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const key = this.generateCacheKey(request);

    const cachedResponse = await this.cacheService.get(key);

    if (cachedResponse) {
      return of(cachedResponse);
    }

    return next.handle().pipe(
      tap(async (response) => {
        await this.cacheService.set(key, instanceToPlain(response), ms('5m'));
      }),
    );
  }

  private generateCacheKey(request: any): string {
    const { url, method, params, query } = request;
    const paramsKey = JSON.stringify(params || {});
    const queryKey = JSON.stringify(query || {});
    return `${method}:${url}:${paramsKey}:${queryKey}`;
  }
}
