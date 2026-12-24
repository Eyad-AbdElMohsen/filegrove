import type { Node } from '../entities/node.entity.js';

/** A node without its place in the tree. */
export type NewNode = Pick<Node, 'ownerId' | 'type' | 'name'> &
  Partial<Pick<Node, 'fileId' | 'mimeType' | 'sizeBytes'>>;
