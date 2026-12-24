import { HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';

export function createRequestIdUsedException(): AppException {
  return new AppException(
    HttpStatus.CONFLICT,
    ErrorCode.RequestIdUsed,
    'This request id belongs to another upload. Use a new one.',
  );
}
