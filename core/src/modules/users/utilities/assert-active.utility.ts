import { HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../../../common/enums/error-code.enum.js';
import { AppException } from '../../../common/exceptions/app.exception.js';
import type { User } from '../entities/user.entity.js';
import { UserStatus } from '../enums/user-status.enum.js';

export function assertActive(user: User): void {
  if (user.status !== UserStatus.Active) {
    throw new AppException(
      HttpStatus.FORBIDDEN,
      ErrorCode.UserSuspended,
      'The user is suspended.',
    );
  }
}
