import type { PageOptions } from '../../api/types/page.type.js';

export interface NewInvitation {
  nodeId: string;
  /** Who should become the owner. */
  toUserId: string;
}

export interface InvitationListOptions extends PageOptions {
  /** `received` by default. */
  direction?: 'received' | 'sent';
}
