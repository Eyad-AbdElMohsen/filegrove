import type { Node } from '../../data/entities/node.entity.js';

export type SharedNode = Node & { sharedAt: Date };
