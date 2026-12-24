import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { decodeTimeCursor } from '../../../../common/utilities/decode-time-cursor.utility.js';
import { encodeCursor } from '../../../../common/utilities/encode-cursor.utility.js';
import type { InvitationsQueryDto } from '../dtos/invitations-query.dto.js';
import { InvitationPageQuery } from '../queries/invitation-page.query.js';
import type { InvitationPage } from '../types/invitation-page.type.js';
import { OpenInvitationsService } from './open-invitations.service.js';

@Injectable()
export class ListInvitationsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly invitationPageQuery: InvitationPageQuery,
    private readonly openInvitationsService: OpenInvitationsService,
  ) {}

  /** Ended invitations are left out, so a page can be shorter than the limit. */
  list(
    userId: string,
    { direction, cursor, limit }: InvitationsQueryDto,
  ): Promise<InvitationPage> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const rows = await this.invitationPageQuery.execute(manager, {
        userId,
        direction,
        after: cursor ? decodeTimeCursor(cursor) : undefined,
        limit: limit + 1,
      });
      const invitations = rows.slice(0, limit);
      const lastInvitation = invitations.at(-1);

      return {
        invitations: await this.openInvitationsService.findOpen(
          manager,
          invitations,
        ),
        nextCursor:
          rows.length > limit && lastInvitation
            ? encodeCursor([
                lastInvitation.createdAt.toISOString(),
                lastInvitation.id,
              ])
            : null,
      };
    });
  }
}
