import type { NodeRole } from '../enums/node-role.enum.js';

/** Everything one user may do on one node. */
export interface NodeRoles {
  /** The higher one of the user's own role and what the link gives. */
  role: NodeRole;
  /** Null when the user has only the link. */
  ownRole: NodeRole | null;
  /** True when the node or a folder above it is in trash. */
  isInTrash: boolean;
}
