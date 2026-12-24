import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import type { Member } from '../types/member.type.js';

export class MemberResponseDto {
  /** The user's id in the host app. */
  externalId: string;

  name: string;

  role: NodeRole;

  /** The item itself, or the folder above it that gives the role. */
  sourceNodeId: string;

  static fromMember({ user, access }: Member): MemberResponseDto {
    return {
      externalId: user.externalId,
      name: user.name,
      role: access.role,
      sourceNodeId: access.sourceNodeId,
    };
  }
}
