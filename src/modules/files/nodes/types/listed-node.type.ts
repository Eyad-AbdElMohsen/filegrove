import type { Node } from '../../data/entities/node.entity.js';

/** The time sorts the section: when it was shared, trashed, starred or used. */
export type ListedNode = Node & { listedAt: Date };
