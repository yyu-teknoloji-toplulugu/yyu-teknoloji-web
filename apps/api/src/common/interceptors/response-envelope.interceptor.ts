import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";

export interface ApiEnvelope<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

@Injectable()
export class ResponseEnvelopeInterceptor<T>
  implements NestInterceptor<T, ApiEnvelope<T>>
{
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiEnvelope<T>> {
    return next.handle().pipe(
      map((payload) => {
        if (
          payload !== null &&
          typeof payload === "object" &&
          "data" in payload &&
          "meta" in payload
        ) {
          const paginated = payload as unknown as {
            data: T;
            meta: Record<string, unknown>;
          };
          return {
            success: true as const,
            data: paginated.data,
            meta: paginated.meta,
          };
        }

        return {
          success: true as const,
          data: payload,
        };
      }),
    );
  }
}
