import { HttpStatus, Injectable } from '@nestjs/common';
import { In } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { Node } from '../../data/entities/node.entity.js';
import { NodeType } from '../../data/enums/node-type.enum.js';
import { NodeRole } from '../enums/node-role.enum.js';
import { NodeAccessQuery } from '../queries/node-access.query.js';
import type { EffectiveAccess } from '../types/effective-access.type.js';
import type { VisibleNode } from '../types/visible-node.type.js';
import { createInsufficientRoleException } from '../utilities/create-insufficient-role-exception.utility.js';
import { createNodeNotFoundException } from '../utilities/create-node-not-found-exception.utility.js';
import { includesRole } from '../utilities/includes-role.utility.js';
import { LinkAccessService } from './link-access.service.js';

/**
 * Loads nodes only when the user has the required role. A node the user cannot
 * see is reported as missing, and a role that is too low as forbidden. The role
 * is the higher one of the user's own role and what the link of the node gives.
 */
@Injectable()
export class NodeAccessService {
  constructor(
    private readonly nodeAccessQuery: NodeAccessQuery,
    private readonly linkAccessService: LinkAccessService,
  ) {}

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
    const accesses = await this.findAccesses(
      manager,
      userId,
      nodeIds,
      requiredRole,
    );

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

  /** Keeps the order of the ids and leaves out what the user may not see. */
  async findVisibleNodes(
    manager: EntityManager,
    userId: string,
    nodeIds: string[],
  ): Promise<Node[]> {
    const accesses = await this.findAccesses(
      manager,
      userId,
      nodeIds,
      NodeRole.Viewer,
    );
    const visibleIds = nodeIds.filter((nodeId) => accesses.has(nodeId));
    const nodes = await manager.findBy(Node, { id: In(visibleIds) });
    const nodesById = new Map(nodes.map((node) => [node.id, node]));

    return visibleIds.flatMap((nodeId) => nodesById.get(nodeId) ?? []);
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

  /**
   * Checks the user's own role and ignores link access. Whoever has only the
   * link cannot see or change how an item is shared.
   */
  async requireOwnRole(
    manager: EntityManager,
    userId: string,
    nodeId: string,
    requiredRole: NodeRole,
  ): Promise<Node> {
    const node = await this.requireNode(
      manager,
      userId,
      nodeId,
      NodeRole.Viewer,
    );

    if (!(await this.hasOwnRole(manager, userId, nodeId, requiredRole))) {
      throw createInsufficientRoleException();
    }

    return node;
  }

  /** Ignores link access, like `requireOwnRole`. */
  async hasOwnRole(
    manager: EntityManager,
    userId: string,
    nodeId: string,
    requiredRole: NodeRole,
  ): Promise<boolean> {
    const [access] = await this.nodeAccessQuery.findForUser(
      manager,
      [nodeId],
      userId,
    );

    return access !== undefined && includesRole(access.role, requiredRole);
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
    const accesses = await this.findAccesses(
      manager,
      userId,
      nodeIds,
      requiredRole,
    );

    return nodeIds.every((nodeId) => {
      const access = accesses.get(nodeId);

      return access !== undefined && includesRole(access.role, requiredRole);
    });
  }

  private async findAccesses(
    manager: EntityManager,
    userId: string,
    nodeIds: string[],
    requiredRole: NodeRole,
  ): Promise<Map<string, EffectiveAccess>> {
    const ownAccesses = await this.nodeAccessQuery.findForUser(
      manager,
      nodeIds,
      userId,
    );
    const accesses = new Map<string, EffectiveAccess>(
      ownAccesses.map((access) => [access.nodeId, access]),
    );
    const otherNodeIds = nodeIds.filter((nodeId) => {
      const access = accesses.get(nodeId);

      return !access || !includesRole(access.role, requiredRole);
    });

    if (otherNodeIds.length === 0) {
      return accesses;
    }

    const linkSettings = await this.linkAccessService.findEffective(
      manager,
      otherNodeIds,
    );

    for (const [nodeId, { role }] of linkSettings) {
      const access = accesses.get(nodeId);

      if (!access || !includesRole(access.role, role)) {
        accesses.set(nodeId, { role, isInTrash: false });
      }
    }

    return accesses;
  }
}
