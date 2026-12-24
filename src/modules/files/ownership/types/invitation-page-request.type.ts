import type { TimePosition } from '../../../../common/types/time-position.type.js';
import type { InvitationDirection } from '../enums/invitation-direction.enum.js';

export interface InvitationPageRequest {
  userId: string;
  direction: InvitationDirection;
  /** The last invitation of the previous page. */
  after?: TimePosition | undefined;
  limit: number;
}
