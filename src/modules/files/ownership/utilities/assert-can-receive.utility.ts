import { HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import type { User } from '../../../users/entities/user.entity.js';
import { UserStatus } from '../../../users/enums/user-status.enum.js';

/** Items cannot go to a suspended user, or to the user who has them. */
export function assertCanReceive(recipient: User, ownerId: string): void {
  if (recipient.id === ownerId) {
    throw new AppException(
      HttpStatus.CONFLICT,
      ErrorCode.AlreadyOwner,
      'The user owns this already.',
    );
  }

  if (recipient.status !== UserStatus.Active) {
    throw new AppException(
      HttpStatus.CONFLICT,
      ErrorCode.UserSuspended,
      'The user is suspended.',
    );
  }
}
