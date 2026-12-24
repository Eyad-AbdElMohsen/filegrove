import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { NodeAccessQuery } from '../../permissions/queries/node-access.query.js';
import { AncestorsQuery } from '../queries/ancestors.query.js';
import type { Ancestor } from '../types/node-view.type.js';

@Injectable()
export class BreadcrumbsService {
  constructor(
    private readonly ancestorsQuery: AncestorsQuery,
    private readonly nodeAccessQuery: NodeAccessQuery,
  ) {}

  /**
   * Returns the folders above the node, the highest first. It starts below the
   * first folder where the user has no role of their own.
   */
  async find(
    manager: EntityManager,
    userId: string,
    nodeId: string,
  ): Promise<Ancestor[]> {
    const ancestors = await this.ancestorsQuery.execute(manager, nodeId);
    const accesses = await this.nodeAccessQuery.findForUser(
      manager,
      ancestors.map(({ id }) => id),
      userId,
    );
    const visibleIds = new Set(accesses.map((access) => access.nodeId));
    const hiddenIndex = ancestors.findIndex(({ id }) => !visibleIds.has(id));
    const visibleAncestors =
      hiddenIndex === -1 ? ancestors : ancestors.slice(0, hiddenIndex);

    return visibleAncestors.toReversed();
  }
}
