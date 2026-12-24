import { HttpStatus, Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import type { Node } from '../../data/entities/node.entity.js';
import { NodeAncestorIdsQuery } from '../../data/queries/node-ancestor-ids.query.js';
import { PlaceNodesQuery } from '../../data/queries/place-nodes.query.js';
import { UpdateSubtreeDepthsQuery } from '../../data/queries/update-subtree-depths.query.js';
import { NodeNamesService } from './node-names.service.js';

/** Changes the tree and keeps it valid. Permissions are the caller's job. */
@Injectable()
export class PlaceNodesService {
  constructor(
    private readonly nodeAncestorIdsQuery: NodeAncestorIdsQuery,
    private readonly placeNodesQuery: PlaceNodesQuery,
    private readonly updateSubtreeDepthsQuery: UpdateSubtreeDepthsQuery,
    private readonly nodeNamesService: NodeNamesService,
  ) {}

  /** Puts nodes of one drive into a folder, or at the root when it is null. */
  async place(
    manager: EntityManager,
    nodes: Node[],
    destination: Node | null,
  ): Promise<void> {
    if (destination) {
      await this.assertNotInsideMovedNode(manager, nodes, destination);
    }

    await this.updateParents(manager, nodes, destination);
    await this.updateDepths(manager, nodes, destination);
  }

  private async assertNotInsideMovedNode(
    manager: EntityManager,
    nodes: Node[],
    destination: Node,
  ): Promise<void> {
    const destinationPath = new Set(
      await this.nodeAncestorIdsQuery.execute(manager, destination.id),
    );

    if (nodes.some(({ id }) => destinationPath.has(id))) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.MoveIntoItself,
        'A folder cannot move into itself or a folder inside it.',
      );
    }
  }

  private async updateParents(
    manager: EntityManager,
    nodes: Node[],
    destination: Node | null,
  ): Promise<void> {
    const [firstNode] = nodes;

    if (!firstNode) {
      return;
    }

    const parentId = destination?.id ?? null;
    const names = await this.nodeNamesService.findAvailableNames(
      manager,
      { treeOwnerId: firstNode.treeOwnerId, parentId },
      nodes,
    );
    const placements = nodes.map(({ id, name }, index) => ({
      id,
      name: names[index] ?? name,
    }));

    await this.placeNodesQuery.execute(manager, parentId, placements);
  }

  private async updateDepths(
    manager: EntityManager,
    nodes: Node[],
    destination: Node | null,
  ): Promise<void> {
    const fits = await this.updateSubtreeDepthsQuery.execute(
      manager,
      nodes.map(({ id }) => id),
      (destination?.depth ?? 0) + 1,
    );

    // The exception also rolls back the new parents.
    if (!fits) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.TooDeep,
        'The move would nest folders too deep.',
      );
    }
  }
}
