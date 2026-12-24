import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import type { Member } from '../types/member.type.js';

export class MemberResponseDto {
  /** The user's id in the host app. */
  externalId: string;

  name: string;

  role: NodeRole;

  /**
   * The item itself, or the folder above it that gives the role. Null when you
   * have no role of your own on that folder.
   */
  sourceNodeId: string | null;

  static fromMember({ user, role, sourceNodeId }: Member): MemberResponseDto {
    return {
      externalId: user.externalId,
      name: user.name,
      role,
      sourceNodeId,
    };
  }
}
