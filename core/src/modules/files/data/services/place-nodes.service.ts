import { HttpStatus, Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import type { Node } from '../entities/node.entity.js';
import { NodeAncestorIdsQuery } from '../queries/node-ancestor-ids.query.js';
import { PlaceNodesQuery } from '../queries/place-nodes.query.js';
import { UpdateSubtreesQuery } from '../queries/update-subtrees.query.js';
import type { NodePosition } from '../types/node-position.type.js';
import { NodeNamesService } from './node-names.service.js';

/**
 * Changes the tree and keeps it valid. Permissions are the caller's job, and
 * the caller must hold the lock of every drive involved.
 */
@Injectable()
export class PlaceNodesService {
  constructor(
    private readonly nodeAncestorIdsQuery: NodeAncestorIdsQuery,
    private readonly placeNodesQuery: PlaceNodesQuery,
    private readonly updateSubtreesQuery: UpdateSubtreesQuery,
    private readonly nodeNamesService: NodeNamesService,
  ) {}

  async moveIntoFolder(
    manager: EntityManager,
    nodes: Node[],
    folder: Node,
  ): Promise<void> {
    await this.assertNotInsideMovedNode(manager, nodes, folder);
    await this.place(manager, nodes, () => ({
      treeOwnerId: folder.treeOwnerId,
      parentId: folder.id,
      depth: folder.depth + 1,
    }));
  }

  async moveToRoot(manager: EntityManager, nodes: Node[]): Promise<void> {
    await this.place(manager, nodes, ({ treeOwnerId }) => ({
      treeOwnerId,
      parentId: null,
      depth: 1,
    }));
  }

  /** Keeps nodes where they are, and gives them a new name if theirs is taken. */
  async keepInPlace(manager: EntityManager, nodes: Node[]): Promise<void> {
    await this.place(manager, nodes, ({ treeOwnerId, parentId, depth }) => ({
      treeOwnerId,
      parentId,
      depth,
    }));
  }

  /** Moves nodes, with everything inside them, to the root of one drive. */
  async moveToDrive(
    manager: EntityManager,
    nodes: Node[],
    treeOwnerId: string,
  ): Promise<void> {
    await this.place(manager, nodes, () => ({
      treeOwnerId,
      parentId: null,
      depth: 1,
    }));
  }

  /** Moves each node, with everything inside it, to its owner's drive root. */
  async returnToOwners(manager: EntityManager, nodes: Node[]): Promise<void> {
    await this.place(manager, nodes, ({ ownerId }) => ({
      treeOwnerId: ownerId,
      parentId: null,
      depth: 1,
    }));
  }

  private async place(
    manager: EntityManager,
    nodes: Node[],
    findPosition: (node: Node) => NodePosition,
  ): Promise<void> {
    if (nodes.length === 0) {
      return;
    }

    const targets = nodes.map((node) => ({
      id: node.id,
      type: node.type,
      name: node.name,
      ...findPosition(node),
    }));
    const names = await this.nodeNamesService.findAvailableNames(
      manager,
      targets.map(({ treeOwnerId, parentId, type, name }) => ({
        containerId: parentId ?? treeOwnerId,
        type,
        name,
      })),
    );
    const placements = targets.map((target, index) => ({
      ...target,
      name: names[index] ?? target.name,
    }));

    await this.placeNodesQuery.execute(manager, placements);

    const fits = await this.updateSubtreesQuery.execute(manager, placements);

    // The exception also rolls back the new parents.
    if (!fits) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.TooDeep,
        'The move would nest folders too deep.',
      );
    }
  }

  private async assertNotInsideMovedNode(
    manager: EntityManager,
    nodes: Node[],
    folder: Node,
  ): Promise<void> {
    const folderPath = new Set(
      await this.nodeAncestorIdsQuery.execute(manager, folder.id),
    );

    if (nodes.some(({ id }) => folderPath.has(id))) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.MoveIntoItself,
        'A folder cannot move into itself or a folder inside it.',
      );
    }
  }
}
