import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import type { Node } from '../../data/entities/node.entity.js';
import { NodeAccessQuery } from '../queries/node-access.query.js';

/**
 * Whoever knows the id of a folder with link access can open it. So the id of
 * a folder above is only for people who have a role of their own there.
 */
@Injectable()
export class HiddenParentsService {
  constructor(private readonly nodeAccessQuery: NodeAccessQuery) {}

  /** Clears the parent ids the user may not know. Call it after saving. */
  async hide(
    manager: EntityManager,
    userId: string,
    nodes: Node[],
  ): Promise<void> {
    const parentIds = nodes.flatMap(({ parentId }) => parentId ?? []);

    if (parentIds.length === 0) {
      return;
    }

    const accesses = await this.nodeAccessQuery.findForUser(
      manager,
      [...new Set(parentIds)],
      userId,
    );
    const visibleIds = new Set(accesses.map(({ nodeId }) => nodeId));

    for (const node of nodes) {
      if (node.parentId && !visibleIds.has(node.parentId)) {
        node.parentId = null;
      }
    }
  }
}
