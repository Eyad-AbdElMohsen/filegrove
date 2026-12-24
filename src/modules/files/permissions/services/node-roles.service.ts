import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { NodeAccessQuery } from '../queries/node-access.query.js';
import type { NodeRoles } from '../types/node-roles.type.js';
import { includesRole } from '../utilities/includes-role.utility.js';
import { LinkAccessService } from './link-access.service.js';

/** Describes roles. `NodeAccessService` is the one that enforces them. */
@Injectable()
export class NodeRolesService {
  constructor(
    private readonly nodeAccessQuery: NodeAccessQuery,
    private readonly linkAccessService: LinkAccessService,
  ) {}

  /** Returns the roles by node id. Nodes without access are missing. */
  async find(
    manager: EntityManager,
    userId: string,
    nodeIds: string[],
  ): Promise<Map<string, NodeRoles>> {
    const ownAccesses = await this.nodeAccessQuery.findForUser(
      manager,
      nodeIds,
      userId,
    );
    const linkSettings = await this.linkAccessService.findEffective(
      manager,
      nodeIds,
    );
    const rolesByNodeId = new Map<string, NodeRoles>(
      ownAccesses.map(({ nodeId, role, isInTrash }) => [
        nodeId,
        { role, ownRole: role, isInTrash },
      ]),
    );

    for (const [nodeId, { role }] of linkSettings) {
      const roles = rolesByNodeId.get(nodeId);

      if (!roles || !includesRole(roles.role, role)) {
        rolesByNodeId.set(nodeId, {
          role,
          ownRole: roles?.ownRole ?? null,
          isInTrash: false,
        });
      }
    }

    return rolesByNodeId;
  }
}
