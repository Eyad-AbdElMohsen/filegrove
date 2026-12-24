import type { InvitationPage } from '../types/invitation-page.type.js';
import { InvitationResponseDto } from './invitation-response.dto.js';

export class InvitationPageResponseDto {
  /** Can be shorter than the limit. Only `nextCursor` tells if more follow. */
  items: InvitationResponseDto[];

  /** Send it as `cursor` to get the next page. Null on the last page. */
  nextCursor: string | null;

  static fromPage({
    invitations,
    nextCursor,
  }: InvitationPage): InvitationPageResponseDto {
    return {
      items: invitations.map((details) =>
        InvitationResponseDto.fromDetails(details),
      ),
      nextCursor,
    };
  }
}
