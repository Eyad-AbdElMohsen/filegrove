import { Injectable } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  ACCESS_KIND_METADATA,
  API_KEY_HEADER,
} from '../constants/auth.constant.js';
import { AccessKind } from '../enums/access-kind.enum.js';
import { ApiKeyService } from '../services/api-key.service.js';
import { UserTokensService } from '../services/user-tokens.service.js';
import type { AuthenticatedRequest } from '../types/authenticated-request.type.js';
import { readBearerToken } from '../utilities/read-bearer-token.utility.js';

/** Runs on every route. A route without a decorator needs a user token. */
@Injectable()
export class AccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly apiKeyService: ApiKeyService,
    private readonly userTokensService: UserTokensService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    switch (this.findAccessKind(context)) {
      case AccessKind.Public:
        break;

      case AccessKind.ApiKey:
        this.apiKeyService.verify(request.get(API_KEY_HEADER));
        break;

      case AccessKind.User:
        request.currentUser = await this.userTokensService.authenticate(
          readBearerToken(request.get('authorization')),
        );
        break;
    }

    return true;
  }

  private findAccessKind(context: ExecutionContext): AccessKind {
    const accessKind = this.reflector.getAllAndOverride<AccessKind | undefined>(
      ACCESS_KIND_METADATA,
      [context.getHandler(), context.getClass()],
    );

    return accessKind ?? AccessKind.User;
  }
}
