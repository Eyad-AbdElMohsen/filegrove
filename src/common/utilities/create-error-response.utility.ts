import type { HttpException } from '@nestjs/common';
import {
  BAD_REQUEST_ERROR,
  FIRST_SERVER_ERROR_STATUS,
  FRAMEWORK_ERRORS,
  INTERNAL_ERROR,
} from '../constants/framework-errors.constant.js';
import { AppException } from '../exceptions/app.exception.js';
import type { ErrorResponse } from '../types/error-response.type.js';
import type { PublicError } from '../types/public-error.type.js';

export function createErrorResponse(exception: HttpException): ErrorResponse {
  if (exception instanceof AppException) {
    const { code, message, details } = exception;

    return { error: { code, message, details } };
  }

  return { error: findFrameworkError(exception.getStatus()) };
}

function findFrameworkError(status: number): PublicError {
  const isServerError = status >= FIRST_SERVER_ERROR_STATUS;
  const fallback = isServerError ? INTERNAL_ERROR : BAD_REQUEST_ERROR;

  return FRAMEWORK_ERRORS.get(status) ?? fallback;
}
