import type { RoleSource } from '../../permissions/types/role-source.type.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';

export class AccessResponseDto {
  /** The role that applies now. Null when the user has no access left. */
  role: NodeRole | null;

  /**
   * The item itself, or the folder above it that gives the role. Null when you
   * have no role of your own on that folder.
   */
  sourceNodeId: string | null;

  static fromAccess(access: RoleSource | null): AccessResponseDto {
    return {
      role: access?.role ?? null,
      sourceNodeId: access?.sourceNodeId ?? null,
    };
  }
}
