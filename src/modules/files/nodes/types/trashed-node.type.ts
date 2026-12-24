import type { Node } from '../../data/entities/node.entity.js';

/** The time comes from the node or the nearest folder in trash above it. */
export type TrashedNode = Node & { inTrashSince: Date };
