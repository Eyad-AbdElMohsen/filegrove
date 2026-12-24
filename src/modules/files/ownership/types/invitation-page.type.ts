import type { InvitationDetails } from './invitation-details.type.js';

export interface InvitationPage {
  invitations: InvitationDetails[];
  nextCursor: string | null;
}
