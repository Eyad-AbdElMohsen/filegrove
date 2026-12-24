import { HttpStatus, Injectable } from '@nestjs/common';
import { In } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { Node } from '../../data/entities/node.entity.js';
import { NodeType } from '../../data/enums/node-type.enum.js';
import type { NodeRole } from '../enums/node-role.enum.js';
import { NodeAccessQuery } from '../queries/node-access.query.js';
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

  /** Returns the nodes in the order of the ids. */
  async requireNodes(
    manager: EntityManager,
    userId: string,
    nodeIds: string[],
    requiredRole: NodeRole,
  ): Promise<Node[]> {
    const roles = await this.findRoles(manager, userId, nodeIds);

    if (nodeIds.some((nodeId) => !roles.has(nodeId))) {
      throw createNodeNotFoundException();
    }

    if ([...roles.values()].some((role) => !includesRole(role, requiredRole))) {
      throw createInsufficientRoleException();
    }

    const nodes = await manager.findBy(Node, { id: In(nodeIds) });
    const positions = new Map(nodeIds.map((nodeId, index) => [nodeId, index]));

    return nodes.sort(
      (left, right) =>
        (positions.get(left.id) ?? 0) - (positions.get(right.id) ?? 0),
    );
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

    if (node.type !== NodeType.Folder) {
      throw new AppException(
        HttpStatus.BAD_REQUEST,
        ErrorCode.NotAFolder,
        'The item is not a folder.',
      );
    }

    return node;
  }

  async hasRoleOnAll(
    manager: EntityManager,
    userId: string,
    nodeIds: string[],
    requiredRole: NodeRole,
  ): Promise<boolean> {
    const roles = await this.findRoles(manager, userId, nodeIds);

    return nodeIds.every((nodeId) => {
      const role = roles.get(nodeId);

      return role !== undefined && includesRole(role, requiredRole);
    });
  }

  private async findRoles(
    manager: EntityManager,
    userId: string,
    nodeIds: string[],
  ): Promise<Map<string, NodeRole>> {
    const accesses = await this.nodeAccessQuery.findForUser(
      manager,
      nodeIds,
      userId,
    );

    return new Map(accesses.map(({ nodeId, role }) => [nodeId, role]));
  }
}
