import type { MemberPage } from '../types/member-page.type.js';
import { MemberResponseDto } from './member-response.dto.js';

export class MemberPageResponseDto {
  items: MemberResponseDto[];

  /** Send it as `cursor` to get the next page. Null on the last page. */
  nextCursor: string | null;

  static fromPage({ members, nextCursor }: MemberPage): MemberPageResponseDto {
    return {
      items: members.map((member) => MemberResponseDto.fromMember(member)),
      nextCursor,
    };
  }
}
