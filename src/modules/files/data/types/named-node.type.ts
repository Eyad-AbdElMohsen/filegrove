import type { Node } from '../entities/node.entity.js';

export type NamedNode = Pick<Node, 'type' | 'name'>;
