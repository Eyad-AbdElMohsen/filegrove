import type { User } from '../../../users/entities/user.entity.js';
import type { RoleSource } from '../../permissions/types/role-source.type.js';

/** A user who can reach a node. */
export interface Member extends RoleSource {
  user: User;
}
