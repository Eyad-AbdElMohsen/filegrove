import type { NodeRole } from '../enums/node-role.enum.js';

/** Link access that a node has itself or inherits from a folder above. */
export interface LinkSetting {
  nodeId: string;
  /** Where someone turned it on. */
  sourceNodeId: string;
  role: NodeRole;
  setById: string;
}
