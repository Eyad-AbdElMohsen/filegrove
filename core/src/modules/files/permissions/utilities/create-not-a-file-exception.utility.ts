import { HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';

export function createNotAFileException(): AppException {
  return new AppException(
    HttpStatus.BAD_REQUEST,
    ErrorCode.NotAFile,
    'The item is not a file.',
  );
}
