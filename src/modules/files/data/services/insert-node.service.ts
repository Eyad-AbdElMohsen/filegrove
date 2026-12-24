import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { Node } from '../entities/node.entity.js';
import type { NewNode } from '../types/new-node.type.js';
import { NodeNamesService } from './node-names.service.js';

@Injectable()
export class InsertNodeService {
  constructor(private readonly nodeNamesService: NodeNamesService) {}

  /**
   * Adds a node to a folder, or to its owner's drive root, under a free name.
   * The caller checks permissions and depth, and must hold the drive lock.
   */
  async insert(
    manager: EntityManager,
    newNode: NewNode,
    parent: Node | null,
  ): Promise<Node> {
    const treeOwnerId = parent?.treeOwnerId ?? newNode.ownerId;
    const containerId = parent?.id ?? treeOwnerId;
    const [name] = await this.nodeNamesService.findAvailableNames(manager, [
      { containerId, type: newNode.type, name: newNode.name },
    ]);

    return manager.save(
      manager.create(Node, {
        ...newNode,
        name,
        treeOwnerId,
        containerId,
        parentId: parent?.id ?? null,
        depth: (parent?.depth ?? 0) + 1,
      }),
    );
  }
}
