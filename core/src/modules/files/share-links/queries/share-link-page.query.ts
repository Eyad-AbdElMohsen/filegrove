import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { ShareLink } from '../entities/share-link.entity.js';
import type { ShareLinkPageRequest } from '../types/share-link-page-request.type.js';

@Injectable()
export class ShareLinkPageQuery {
  /** Lists the links of one node, newest first. */
  execute(
    manager: EntityManager,
    { nodeId, after, limit }: ShareLinkPageRequest,
  ): Promise<ShareLink[]> {
    return manager.query<ShareLink[]>(
      `SELECT *
       FROM "shareLinks"
       WHERE "nodeId" = $1
         AND ($2::timestamptz IS NULL OR ("createdAt", "id") < ($2, $3::uuid))
       ORDER BY "createdAt" DESC, "id" DESC
       LIMIT $4`,
      [nodeId, after?.time ?? null, after?.id ?? null, limit],
    );
  }
}
