import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { OwnershipInvitation } from '../entities/ownership-invitation.entity.js';
import { InvitationDirection } from '../enums/invitation-direction.enum.js';
import type { InvitationPageRequest } from '../types/invitation-page-request.type.js';

const USER_COLUMNS: Record<InvitationDirection, string> = {
  [InvitationDirection.Received]: '"toUserId"',
  [InvitationDirection.Sent]: '"fromUserId"',
};

@Injectable()
export class InvitationPageQuery {
  /** Lists the invitations of one user, newest first. */
  execute(
    manager: EntityManager,
    { userId, direction, after, limit }: InvitationPageRequest,
  ): Promise<OwnershipInvitation[]> {
    return manager.query<OwnershipInvitation[]>(
      `SELECT *
       FROM "ownershipInvitations"
       WHERE ${USER_COLUMNS[direction]} = $1
         AND ($2::timestamptz IS NULL OR ("createdAt", "id") < ($2, $3::uuid))
       ORDER BY "createdAt" DESC, "id" DESC
       LIMIT $4`,
      [userId, after?.time ?? null, after?.id ?? null, limit],
    );
  }
}
