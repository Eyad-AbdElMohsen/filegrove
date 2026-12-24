import type { Member } from './member.type.js';

export interface MemberPage {
  members: Member[];
  nextCursor: string | null;
}
