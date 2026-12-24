import { SetMetadata } from '@nestjs/common';
import type { CustomDecorator } from '@nestjs/common';
import { ACCESS_KIND_METADATA } from '../constants/auth.constant.js';
import { AccessKind } from '../enums/access-kind.enum.js';

/** Opens a route to everyone. */
export function PublicAccess(): CustomDecorator {
  return SetMetadata(ACCESS_KIND_METADATA, AccessKind.Public);
}
