import type { Node } from '../../data/entities/node.entity.js';

export interface NodePage {
  nodes: Node[];
  nextCursor: string | null;
}
