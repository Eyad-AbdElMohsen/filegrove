import { HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';

export function createUploadNotFoundException(): AppException {
  return new AppException(
    HttpStatus.NOT_FOUND,
    ErrorCode.UploadNotFound,
    'Upload not found.',
  );
}
