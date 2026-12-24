import { HttpStatus, Injectable } from '@nestjs/common';
import { In } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { Node } from '../../data/entities/node.entity.js';
import { NodeType } from '../../data/enums/node-type.enum.js';
import type { NodeRole } from '../enums/node-role.enum.js';
import { NodeAccessQuery } from '../queries/node-access.query.js';
import type { NodeAccess } from '../types/node-access.type.js';
import type { VisibleNode } from '../types/visible-node.type.js';
import { createInsufficientRoleException } from '../utilities/create-insufficient-role-exception.utility.js';
import { createNodeNotFoundException } from '../utilities/create-node-not-found-exception.utility.js';
import { includesRole } from '../utilities/includes-role.utility.js';

/**
 * Loads nodes only when the user has the required role. A node the user cannot
 * see is reported as missing, and a role that is too low as forbidden.
 */
@Injectable()
export class NodeAccessService {
  constructor(private readonly nodeAccessQuery: NodeAccessQuery) {}

  /**
   * Returns the nodes in the order of the ids, and tells which are in trash.
   * Only owners still see their items in trash.
   */
  async requireVisibleNodes(
    manager: EntityManager,
    userId: string,
    nodeIds: string[],
    requiredRole: NodeRole,
  ): Promise<VisibleNode[]> {
    const accesses = await this.findAccesses(manager, userId, nodeIds);

    for (const { role } of accesses.values()) {
      if (!includesRole(role, requiredRole)) {
        throw createInsufficientRoleException();
      }
    }

    const nodes = await manager.findBy(Node, { id: In(nodeIds) });
    const nodesById = new Map(nodes.map((node) => [node.id, node]));

    return nodeIds.map((nodeId) => {
      const node = nodesById.get(nodeId);
      const access = accesses.get(nodeId);

      if (!node || !access) {
        throw createNodeNotFoundException();
      }

      return { node, isInTrash: access.isInTrash };
    });
  }

  /** Returns the nodes in the order of the ids. Items in trash are refused. */
  async requireNodes(
    manager: EntityManager,
    userId: string,
    nodeIds: string[],
    requiredRole: NodeRole,
  ): Promise<Node[]> {
    const visibleNodes = await this.requireVisibleNodes(
      manager,
      userId,
      nodeIds,
      requiredRole,
    );

    if (visibleNodes.some(({ isInTrash }) => isInTrash)) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.InTrash,
        'The item is in trash. Restore it first.',
      );
    }

    return visibleNodes.map(({ node }) => node);
  }

  async requireNode(
    manager: EntityManager,
    userId: string,
    nodeId: string,
    requiredRole: NodeRole,
  ): Promise<Node> {
    const [node] = await this.requireNodes(
      manager,
      userId,
      [nodeId],
      requiredRole,
    );

    if (!node) {
      throw createNodeNotFoundException();
    }

    return node;
  }

  async requireFolder(
    manager: EntityManager,
    userId: string,
    folderId: string,
    requiredRole: NodeRole,
  ): Promise<Node> {
    const node = await this.requireNode(
      manager,
      userId,
      folderId,
      requiredRole,
    );
    this.assertFolder(node);

    return node;
  }

  assertFolder({ type }: Node): void {
    if (type !== NodeType.Folder) {
      throw new AppException(
        HttpStatus.BAD_REQUEST,
        ErrorCode.NotAFolder,
        'The item is not a folder.',
      );
    }
  }

  async hasRoleOnAll(
    manager: EntityManager,
    userId: string,
    nodeIds: string[],
    requiredRole: NodeRole,
  ): Promise<boolean> {
    const accesses = await this.findAccesses(manager, userId, nodeIds);

    return nodeIds.every((nodeId) => {
      const access = accesses.get(nodeId);

      return access !== undefined && includesRole(access.role, requiredRole);
    });
  }

  private async findAccesses(
    manager: EntityManager,
    userId: string,
    nodeIds: string[],
  ): Promise<Map<string, NodeAccess>> {
    const accesses = await this.nodeAccessQuery.findForUser(
      manager,
      nodeIds,
      userId,
    );

    return new Map(accesses.map((access) => [access.nodeId, access]));
  }
}
