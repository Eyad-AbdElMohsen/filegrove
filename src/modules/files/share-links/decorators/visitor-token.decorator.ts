import { createParamDecorator } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { readBearerToken } from '../../../auth/utilities/read-bearer-token.utility.js';

/** The token from opening a share link, if the request has one. */
export const VisitorToken = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string | undefined =>
    readBearerToken(
      context.switchToHttp().getRequest<Request>().get('authorization'),
    ),
);
