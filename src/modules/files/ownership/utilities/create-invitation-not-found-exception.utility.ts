import { HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';

export function createInvitationNotFoundException(): AppException {
  return new AppException(
    HttpStatus.NOT_FOUND,
    ErrorCode.InvitationNotFound,
    'The invitation does not exist or is no longer open.',
  );
}
