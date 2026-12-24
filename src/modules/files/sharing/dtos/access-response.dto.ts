import type { NodeAccess } from '../../permissions/types/node-access.type.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';

export class AccessResponseDto {
  /** The role that applies now. Null when the user has no access left. */
  role: NodeRole | null;

  /** The item itself, or the folder above it that gives the role. */
  sourceNodeId: string | null;

  static fromAccess(access: NodeAccess | null): AccessResponseDto {
    return {
      role: access?.role ?? null,
      sourceNodeId: access?.sourceNodeId ?? null,
    };
  }
}
