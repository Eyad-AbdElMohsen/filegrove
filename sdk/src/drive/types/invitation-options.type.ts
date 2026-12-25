import type { UserId } from '../../api/types/user-id.type.js';
import type { PageOptions } from '../../api/types/page.type.js';

export interface NewInvitation {
  nodeId: string;
  /** Who should become the owner. */
  toUserId: UserId;
}

export interface InvitationListOptions extends PageOptions {
  /** `received` by default. */
  direction?: 'received' | 'sent';
}
