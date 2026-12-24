import { HttpStatus, Injectable } from '@nestjs/common';
import { In } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { Node } from '../../data/entities/node.entity.js';
import { NodeType } from '../../data/enums/node-type.enum.js';

/** Loads nodes from the user's own drive. Anything else counts as missing. */
@Injectable()
export class NodeLookupService {
  async getNode(
    manager: EntityManager,
    userId: string,
    nodeId: string,
  ): Promise<Node> {
    const node = await manager.findOneBy(Node, {
      id: nodeId,
      treeOwnerId: userId,
    });

    if (!node) {
      throw this.createNotFoundException();
    }

    return node;
  }

  /** Returns the nodes in the order of the ids. */
  async getNodes(
    manager: EntityManager,
    userId: string,
    nodeIds: string[],
  ): Promise<Node[]> {
    const nodes = await manager.findBy(Node, {
      id: In(nodeIds),
      treeOwnerId: userId,
    });
    const nodesById = new Map(nodes.map((node) => [node.id, node]));

    return nodeIds.map((nodeId) => {
      const node = nodesById.get(nodeId);

      if (!node) {
        throw this.createNotFoundException();
      }

      return node;
    });
  }

  async getFolder(
    manager: EntityManager,
    userId: string,
    folderId: string,
  ): Promise<Node> {
    const node = await this.getNode(manager, userId, folderId);

    if (node.type !== NodeType.Folder) {
      throw new AppException(
        HttpStatus.BAD_REQUEST,
        ErrorCode.NotAFolder,
        'The item is not a folder.',
      );
    }

    return node;
  }

  private createNotFoundException(): AppException {
    return new AppException(
      HttpStatus.NOT_FOUND,
      ErrorCode.NodeNotFound,
      'The item does not exist.',
    );
  }
}
