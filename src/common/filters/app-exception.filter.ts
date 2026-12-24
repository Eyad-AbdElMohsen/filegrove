import { Catch, HttpException, Logger } from '@nestjs/common';
import type { ArgumentsHost, ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { createErrorResponse } from '../utilities/create-error-response.utility.js';
import { toHttpException } from '../utilities/to-http-exception.utility.js';

/** Gives every error the same response shape. */
@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AppExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    if (!(exception instanceof HttpException)) {
      // Only the stack: a database error object also carries the query values.
      this.logger.error(
        exception instanceof Error ? exception.stack : 'Unknown error thrown',
      );
    }

    const httpException = toHttpException(exception);

    host
      .switchToHttp()
      .getResponse<Response>()
      .status(httpException.getStatus())
      .json(createErrorResponse(httpException));
  }
}
