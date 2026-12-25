import type { User } from '../../../users/entities/user.entity.js';
import type { Node } from '../../data/entities/node.entity.js';
import type { NodeRoles } from '../../permissions/types/node-roles.type.js';

/** A node as one user sees it. */
export interface NodeView extends NodeRoles {
  node: Node;
  owner: User;
  isStarred: boolean;
  isInOwnDrive: boolean;
  canMove: boolean;
}

export interface NodeViewPage {
  views: NodeView[];
  nextCursor: string | null;
}

/** One opened node, with the way to it. */
export interface NodeDetails {
  view: NodeView;
  ancestors: Ancestor[];
}

/** A folder above a node. */
export interface Ancestor {
  id: string;
  name: string;
}
