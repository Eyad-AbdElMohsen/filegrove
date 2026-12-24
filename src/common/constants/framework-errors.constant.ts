import { HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../enums/error-code.enum.js';
import type { PublicError } from '../types/public-error.type.js';

export const FIRST_SERVER_ERROR_STATUS = 500;

export const INTERNAL_ERROR: PublicError = {
  code: ErrorCode.InternalError,
  message: 'Something went wrong.',
};

export const BAD_REQUEST_ERROR: PublicError = {
  code: ErrorCode.BadRequest,
  message: 'The request could not be processed.',
};

/**
 * Replies for errors raised by Nest or Express instead of our services. Their
 * own messages can repeat parts of the request, so clients never see them.
 */
export const FRAMEWORK_ERRORS: ReadonlyMap<number, PublicError> = new Map([
  [
    HttpStatus.NOT_FOUND,
    { code: ErrorCode.NotFound, message: 'The route does not exist.' },
  ],
  [
    HttpStatus.PAYLOAD_TOO_LARGE,
    {
      code: ErrorCode.PayloadTooLarge,
      message: 'The request body is too large.',
    },
  ],
  [
    HttpStatus.TOO_MANY_REQUESTS,
    {
      code: ErrorCode.TooManyRequests,
      message: 'Too many attempts. Try again in a minute.',
    },
  ],
  [
    HttpStatus.SERVICE_UNAVAILABLE,
    {
      code: ErrorCode.ServiceUnavailable,
      message: 'The service is not available right now.',
    },
  ],
]);
