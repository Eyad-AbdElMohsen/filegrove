import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import type { PageQueryDto } from '../../../../common/dtos/page-query.dto.js';
import { encodeCursor } from '../../../../common/utilities/encode-cursor.utility.js';
import { UsersService } from '../../../users/services/users.service.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessQuery } from '../../permissions/queries/node-access.query.js';
import { HiddenParentsService } from '../../permissions/services/hidden-parents.service.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import type { NodeAccess } from '../../permissions/types/node-access.type.js';
import { decodeMemberCursor } from '../utilities/decode-member-cursor.utility.js';
import type { Member } from '../types/member.type.js';
import type { MemberPage } from '../types/member-page.type.js';

@Injectable()
export class ListMembersService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly nodeAccessService: NodeAccessService,
    private readonly nodeAccessQuery: NodeAccessQuery,
    private readonly hiddenParentsService: HiddenParentsService,
    private readonly usersService: UsersService,
  ) {}

  /** Lists everyone who can reach the node, with direct or inherited access. */
  list(
    userId: string,
    nodeId: string,
    { cursor, limit }: PageQueryDto,
  ): Promise<MemberPage> {
    // One snapshot, so the list cannot be newer than the permission check.
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      await this.nodeAccessService.requireOwnRole(
        manager,
        userId,
        nodeId,
        NodeRole.Editor,
      );

      const rows = await this.nodeAccessQuery.findForEveryone(manager, nodeId, {
        afterUserId: cursor ? decodeMemberCursor(cursor) : undefined,
        limit: limit + 1,
      });
      const accesses = rows.slice(0, limit);
      const lastAccess = accesses.at(-1);

      return {
        members: await this.addDetails(manager, userId, accesses),
        nextCursor:
          rows.length > limit && lastAccess
            ? encodeCursor([lastAccess.userId])
            : null,
      };
    });
  }

  private async addDetails(
    manager: EntityManager,
    readerId: string,
    accesses: NodeAccess[],
  ): Promise<Member[]> {
    const users = await this.usersService.findByIds(
      accesses.map(({ userId }) => userId),
      manager,
    );
    const usersById = new Map(users.map((user) => [user.id, user]));

    const sources = await this.hiddenParentsService.hideSources(
      manager,
      readerId,
      accesses,
    );

    return sources.flatMap((source, index) => {
      const user = usersById.get(accesses[index]?.userId ?? '');

      return user ? [{ ...source, user }] : [];
    });
  }
}
