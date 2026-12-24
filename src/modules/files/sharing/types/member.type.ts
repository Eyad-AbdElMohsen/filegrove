import type { User } from '../../../users/entities/user.entity.js';
import type { NodeAccess } from '../../permissions/types/node-access.type.js';

/** A user who can reach a node. */
export interface Member {
  user: User;
  access: NodeAccess;
}
