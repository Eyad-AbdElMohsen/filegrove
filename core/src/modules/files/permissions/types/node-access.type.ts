import type { NodeRole } from '../enums/node-role.enum.js';

/** The role one user has on one node, and where it comes from. */
export interface NodeAccess {
  nodeId: string;
  userId: string;
  role: NodeRole;
  /** The node itself, or the folder above it that gives the role. */
  sourceNodeId: string;
  /** True when the user owns the source or the drive, false when the role was granted. */
  isFromOwnership: boolean;
  /** True when the node or a folder above it is in trash. */
  isInTrash: boolean;
}
