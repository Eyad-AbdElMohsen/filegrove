import { HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../enums/error-code.enum.js';
import { AppException } from '../exceptions/app.exception.js';

export function createInvalidCursorException(): AppException {
  return new AppException(
    HttpStatus.BAD_REQUEST,
    ErrorCode.InvalidCursor,
    'The cursor is not valid.',
  );
}
