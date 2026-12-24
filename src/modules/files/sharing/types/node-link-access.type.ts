import type { NodeRole } from '../../permissions/enums/node-role.enum.js';
import type { RoleSource } from '../../permissions/types/role-source.type.js';

export interface NodeLinkAccess {
  /** Set on the item itself. */
  ownRole: NodeRole | null;
  /** The highest one that applies, from the item or a folder above it. */
  effective: RoleSource | null;
}
