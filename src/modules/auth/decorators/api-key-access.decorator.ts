import { SetMetadata, applyDecorators } from '@nestjs/common';
import { ApiSecurity } from '@nestjs/swagger';
import {
  ACCESS_KIND_METADATA,
  API_KEY_HEADER,
} from '../constants/auth.constant.js';
import { AccessKind } from '../enums/access-kind.enum.js';

/** Limits a route to the host app's backend. */
export function ApiKeyAccess(): ClassDecorator & MethodDecorator {
  return applyDecorators(
    SetMetadata(ACCESS_KIND_METADATA, AccessKind.ApiKey),
    ApiSecurity(API_KEY_HEADER),
  );
}
