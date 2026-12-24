import type { NodeRole } from '../enums/node-role.enum.js';

/** A role, and where it comes from as far as the reader may know. */
export interface RoleSource {
  role: NodeRole;
  /** Null when it is a folder that the reader has no role on. */
  sourceNodeId: string | null;
}
