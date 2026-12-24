import type { Node } from '../../data/entities/node.entity.js';

export interface VisibleNode {
  node: Node;
  /** True when the node or a folder above it is in trash. */
  isInTrash: boolean;
}
