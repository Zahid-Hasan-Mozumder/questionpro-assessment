import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
    statusCode: number;
    message: string;
    data: T;
}

@Injectable()
export class TransformInterceptor<T>
    implements NestInterceptor<T, Response<T>> {
    intercept(
        context: ExecutionContext,
        next: CallHandler,
    ): Observable<Response<T>> {
        return next.handle().pipe(
            map((data) => {
                const ctx = context.switchToHttp();
                const response = ctx.getResponse();
                const statusCode = response.statusCode;

                let message = 'Success';
                let responseData = data;

                // Extract message from response data if it's an object
                if (data && typeof data === 'object' && !Array.isArray(data)) {
                    if ('message' in data) {
                        message = Array.isArray(data.message)
                            ? (data.message as string[])[0]
                            : (data.message as string);
                    }

                    const { message: _, ...rest } = data as any;

                    if (Object.keys(rest).length === 0) {
                        responseData = null;
                    } else if ('data' in rest && Object.keys(rest).length === 1) {
                        // Flatten `{ message: "...", data: {...} }`
                        responseData = rest.data;
                    } else {
                        // Put all other fields into data
                        responseData = rest;
                    }
                } else if (Array.isArray(data)) {
                    responseData = data;
                }

                return {
                    statusCode,
                    message,
                    data: responseData,
                };
            }),
        );
    }
}