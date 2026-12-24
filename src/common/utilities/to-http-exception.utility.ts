import { HttpException, InternalServerErrorException } from '@nestjs/common';

/** Hides the details of unexpected errors from the client. */
export function toHttpException(exception: unknown): HttpException {
  return exception instanceof HttpException
    ? exception
    : new InternalServerErrorException();
}
