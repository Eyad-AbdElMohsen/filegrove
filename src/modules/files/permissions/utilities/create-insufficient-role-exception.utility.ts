import { HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';

export function createInsufficientRoleException(): AppException {
  return new AppException(
    HttpStatus.FORBIDDEN,
    ErrorCode.InsufficientRole,
    'Your role does not allow this.',
  );
}
