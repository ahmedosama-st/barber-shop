import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { iif, Observable, of } from 'rxjs';
import { Response } from 'express';
import { PaginatedResults } from '@common/helpers/paginated-results';
import { mergeMap } from 'rxjs/operators';

@Injectable()
export class PaginatedResultsInterceptor<T>
  implements NestInterceptor<PaginatedResults<T>, any>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler<PaginatedResults<T>>,
  ): Observable<any> | Promise<Observable<any>> {
    return next
      .handle()
      .pipe(
        mergeMap((resData) =>
          iif(
            () => resData instanceof PaginatedResults,
            this.transform(context, resData),
            of(resData),
          ),
        ),
      );
  }

  private transform(
    context: ExecutionContext,
    resData: PaginatedResults<T>,
  ): Observable<T[]> {
    context
      .switchToHttp()
      .getResponse<Response>()
      .setHeader('X-Total-Count', resData.count);
    return of(resData.data);
  }
}
