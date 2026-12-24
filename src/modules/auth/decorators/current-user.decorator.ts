import { createParamDecorator } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import type { User } from '../../users/entities/user.entity.js';
import type { AuthenticatedRequest } from '../types/authenticated-request.type.js';

/** The signed-in user. Only for routes that need a user token. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): User =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().currentUser,
);
