import type { User } from '../../../users/entities/user.entity.js';
import type { Node } from '../../data/entities/node.entity.js';
import type { OwnershipInvitation } from '../entities/ownership-invitation.entity.js';

export interface InvitationDetails {
  invitation: OwnershipInvitation;
  node: Node;
  fromUser: User;
  toUser: User;
}
