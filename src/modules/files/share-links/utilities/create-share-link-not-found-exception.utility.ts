import { HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';

export function createShareLinkNotFoundException(): AppException {
  return new AppException(
    HttpStatus.NOT_FOUND,
    ErrorCode.ShareLinkNotFound,
    'The link does not exist or no longer works.',
  );
}
