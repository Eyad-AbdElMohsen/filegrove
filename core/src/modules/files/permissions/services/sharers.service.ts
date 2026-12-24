import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { UsersService } from '../../../users/services/users.service.js';
import { NodeRole } from '../enums/node-role.enum.js';
import { NodeAccessQuery } from '../queries/node-access.query.js';
import type { NodeAccess } from '../types/node-access.type.js';
import type { Sharer } from '../types/sharer.type.js';
import { includesRole } from '../utilities/includes-role.utility.js';

/**
 * Links depend on the person who made them. Checking that person on every read
 * covers every way to lose a role: a changed grant, a move, trash, suspension.
 */
@Injectable()
export class SharersService {
  constructor(
    private readonly nodeAccessQuery: NodeAccessQuery,
    private readonly usersService: UsersService,
  ) {}

  /**
   * Keeps the items whose sharer may still share: an active user who is an
   * editor by their own role, on a node outside trash.
   */
  async keepEntitled<Item>(
    manager: EntityManager,
    items: Item[],
    getSharer: (item: Item) => Sharer,
  ): Promise<Item[]> {
    if (items.length === 0) {
      return [];
    }

    const sharers = items.map((item) => getSharer(item));
    const activeUserIds = await this.usersService.findActiveIds(
      [...new Set(sharers.map(({ userId }) => userId))],
      manager,
    );
    const accesses = await this.nodeAccessQuery.findForSharers(
      manager,
      sharers,
    );
    const entitledKeys = new Set(
      accesses
        .filter((access) => this.canShare(access, activeUserIds))
        .map((access) => this.getKey(access)),
    );

    return items.filter((item) =>
      entitledKeys.has(this.getKey(getSharer(item))),
    );
  }

  private canShare(
    { userId, role, isInTrash }: NodeAccess,
    activeUserIds: Set<string>,
  ): boolean {
    return (
      activeUserIds.has(userId) &&
      !isInTrash &&
      includesRole(role, NodeRole.Editor)
    );
  }

  private getKey({ nodeId, userId }: Sharer): string {
    return `${nodeId}:${userId}`;
  }
}
