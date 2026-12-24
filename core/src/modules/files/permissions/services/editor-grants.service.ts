import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { NodeGrant } from '../entities/node-grant.entity.js';
import { NodeRole } from '../enums/node-role.enum.js';
import { NodeAccessQuery } from '../queries/node-access.query.js';
import { includesRole } from '../utilities/includes-role.utility.js';

@Injectable()
export class EditorGrantsService {
  constructor(private readonly nodeAccessQuery: NodeAccessQuery) {}

  /**
   * Makes the user an editor of the node, unless they can edit it already. The
   * caller must hold the drive lock.
   */
  async ensureEditor(
    manager: EntityManager,
    nodeId: string,
    userId: string,
  ): Promise<void> {
    const [access] = await this.nodeAccessQuery.findForUser(
      manager,
      [nodeId],
      userId,
    );

    if (access && includesRole(access.role, NodeRole.Editor)) {
      return;
    }

    await manager.upsert(NodeGrant, { nodeId, userId, role: NodeRole.Editor }, [
      'nodeId',
      'userId',
    ]);
  }
}
