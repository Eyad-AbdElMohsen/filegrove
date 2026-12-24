import type { Node } from '../entities/node.entity.js';

/** A node as its siblings see it. */
export type ContainedNode = Pick<Node, 'containerId' | 'type' | 'name'>;
