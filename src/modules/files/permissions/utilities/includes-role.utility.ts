import { NodeRole } from '../enums/node-role.enum.js';

const ROLE_RANKS: Record<NodeRole, number> = {
  [NodeRole.Viewer]: 1,
  [NodeRole.Editor]: 2,
  [NodeRole.Owner]: 3,
};

/** Tells whether a role allows everything the required role allows. */
export function includesRole(role: NodeRole, requiredRole: NodeRole): boolean {
  return ROLE_RANKS[role] >= ROLE_RANKS[requiredRole];
}
