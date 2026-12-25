import { HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../../../common/enums/error-code.enum.js';
import { AppException } from '../../../common/exceptions/app.exception.js';

export function createUserNotFoundException(): AppException {
  return new AppException(
    HttpStatus.NOT_FOUND,
    ErrorCode.UserNotFound,
    'Filegrove does not know this user yet. Save them first.',
  );
}
