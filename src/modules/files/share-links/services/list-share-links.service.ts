import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { decodeTimeCursor } from '../../../../common/utilities/decode-time-cursor.utility.js';
import { encodeCursor } from '../../../../common/utilities/encode-cursor.utility.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import { ShareLinkPageQuery } from '../queries/share-link-page.query.js';
import type { ShareLinkPage } from '../types/share-link-page.type.js';
import { ActiveShareLinksService } from './active-share-links.service.js';
import { ShareLinkTokensService } from './share-link-tokens.service.js';

@Injectable()
export class ListShareLinksService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly nodeAccessService: NodeAccessService,
    private readonly shareLinkPageQuery: ShareLinkPageQuery,
    private readonly activeShareLinksService: ActiveShareLinksService,
    private readonly shareLinkTokensService: ShareLinkTokensService,
  ) {}

  /** Lists the links of every creator, so an editor can stop any of them. */
  list(
    userId: string,
    nodeId: string,
    { cursor, limit }: PageQueryDto,
  ): Promise<ShareLinkPage> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      await this.nodeAccessService.requireOwnRole(
        manager,
        userId,
        nodeId,
        NodeRole.Editor,
      );

      const rows = await this.shareLinkPageQuery.execute(manager, {
        nodeId,
        after: cursor ? decodeTimeCursor(cursor) : undefined,
        limit: limit + 1,
      });
      const shareLinks = rows.slice(0, limit);
      const lastLink = shareLinks.at(-1);
      const activeIds = await this.activeShareLinksService.findActiveIds(
        manager,
        shareLinks,
      );

      return {
        shareLinks: shareLinks.map((shareLink) => ({
          shareLink,
          token: this.shareLinkTokensService.create(shareLink.id),
          isActive: activeIds.has(shareLink.id),
        })),
        nextCursor:
          rows.length > limit && lastLink
            ? encodeCursor([lastLink.createdAt.toISOString(), lastLink.id])
            : null,
      };
    });
  }
}
