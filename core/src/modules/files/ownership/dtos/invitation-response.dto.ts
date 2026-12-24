import { PublicNodeResponseDto } from '../../nodes/dtos/public-node-response.dto.js';
import type { InvitationDetails } from '../types/invitation-details.type.js';
import { InvitedUserResponseDto } from './invited-user-response.dto.js';

export class InvitationResponseDto {
  id: string;

  node: PublicNodeResponseDto;

  from: InvitedUserResponseDto;

  to: InvitedUserResponseDto;

  createdAt: Date;

  static fromDetails({
    invitation,
    node,
    fromUser,
    toUser,
  }: InvitationDetails): InvitationResponseDto {
    return {
      id: invitation.id,
      node: PublicNodeResponseDto.fromNode(node),
      from: InvitedUserResponseDto.fromUser(fromUser),
      to: InvitedUserResponseDto.fromUser(toUser),
      createdAt: invitation.createdAt,
    };
  }
}
