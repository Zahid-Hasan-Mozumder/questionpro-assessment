import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger(AllExceptionsFilter.name);

    constructor(private readonly httpAdapterHost: HttpAdapterHost) { }

    catch(exception: unknown, host: ArgumentsHost) {
        const { httpAdapter } = this.httpAdapterHost;
        const ctx = host.switchToHttp();

        const httpStatus =
            exception instanceof HttpException
                ? exception.getStatus()
                : HttpStatus.INTERNAL_SERVER_ERROR;

        let message = 'Internal Server Error';
        let errorDetail: any = null;

        if (exception instanceof HttpException) {
            const response = exception.getResponse();
            if (typeof response === 'object' && response !== null) {
                message = (response as any).message || exception.message;

                // Handle ValidationPipe array of messages
                if (Array.isArray((response as any).message)) {
                    message = (response as any).message[0];
                    errorDetail = (response as any).message;
                } else {
                    errorDetail = (response as any).error || exception.message;
                }
            } else {
                message = exception.message;
                errorDetail = response;
            }
        } else {
            if (exception instanceof Error) {
                message = exception.message;
            }
        }

        if (httpStatus === HttpStatus.INTERNAL_SERVER_ERROR) {
            this.logger.error(
                `Exception: ${message}`,
                exception instanceof Error ? exception.stack : '',
            );
        }

        const responseBody = {
            statusCode: httpStatus,
            message,
            error: errorDetail,
        };

        httpAdapter.reply(ctx.getResponse(), responseBody, httpStatus);
    }
}