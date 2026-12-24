import { HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';

export function createContentChangedException(): AppException {
  return new AppException(
    HttpStatus.CONFLICT,
    ErrorCode.ChangedMeanwhile,
    'The file changed since you last saw it. Load it again.',
  );
}
