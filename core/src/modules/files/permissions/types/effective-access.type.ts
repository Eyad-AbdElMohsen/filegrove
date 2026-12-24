import type { NodeAccess } from './node-access.type.js';

/** What a user may do with a node, by their own role or by its link. */
export type EffectiveAccess = Pick<NodeAccess, 'role' | 'isInTrash'>;
