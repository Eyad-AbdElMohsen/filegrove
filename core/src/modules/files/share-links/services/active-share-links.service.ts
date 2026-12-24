import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { SharersService } from '../../permissions/services/sharers.service.js';
import type { ShareLink } from '../entities/share-link.entity.js';

/** Decides which links work now. */
@Injectable()
export class ActiveShareLinksService {
  constructor(private readonly sharersService: SharersService) {}

  async findActiveIds(
    manager: EntityManager,
    shareLinks: ShareLink[],
  ): Promise<Set<string>> {
    const now = new Date();
    const currentLinks = shareLinks.filter(
      ({ expiresAt }) => expiresAt === null || expiresAt > now,
    );
    const activeLinks = await this.sharersService.keepEntitled(
      manager,
      currentLinks,
      ({ nodeId, creatorId }) => ({ nodeId, userId: creatorId }),
    );

    return new Set(activeLinks.map(({ id }) => id));
  }
}
