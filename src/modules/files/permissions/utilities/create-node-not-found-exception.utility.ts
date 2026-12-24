import { HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';

/** Also used for items the user may not see, so ids do not leak. */
export function createNodeNotFoundException(): AppException {
  return new AppException(
    HttpStatus.NOT_FOUND,
    ErrorCode.NodeNotFound,
    'The item does not exist.',
  );
}
