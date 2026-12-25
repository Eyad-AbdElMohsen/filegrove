import { Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { UsersService } from '../../../users/services/users.service.js';
import type { Node } from '../../data/entities/node.entity.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { HiddenParentsService } from '../../permissions/services/hidden-parents.service.js';
import { NodeRolesService } from '../../permissions/services/node-roles.service.js';
import { includesRole } from '../../permissions/utilities/includes-role.utility.js';
import { StarsService } from '../../stars/services/stars.service.js';
import type { NodePage } from '../types/node-page.type.js';
import type { NodeView, NodeViewPage } from '../types/node-view.type.js';
import { canTakeFromParent } from '../utilities/can-take-from-parent.utility.js';

/** Adds what a user interface needs to know about each node. */
@Injectable()
export class NodeViewsService {
  constructor(
    private readonly usersService: UsersService,
    private readonly starsService: StarsService,
    private readonly nodeRolesService: NodeRolesService,
    private readonly hiddenParentsService: HiddenParentsService,
  ) {}

  async createPage(
    manager: EntityManager,
    userId: string,
    { nodes, nextCursor }: NodePage,
  ): Promise<NodeViewPage> {
    return { views: await this.create(manager, userId, nodes), nextCursor };
  }

  /**
   * The user must have access to every node. Use one snapshot for loading the
   * nodes and for this. It also hides the parent ids the user may not know.
   */
  async create(
    manager: EntityManager,
    userId: string,
    nodes: Node[],
  ): Promise<NodeView[]> {
    const nodeIds = nodes.map(({ id }) => id);
    const parentIds = nodes.flatMap(({ parentId }) => parentId ?? []);
    const roles = await this.nodeRolesService.find(manager, userId, [
      ...new Set([...nodeIds, ...parentIds]),
    ]);
    const starredIds = await this.starsService.findStarredIds(
      manager,
      userId,
      nodeIds,
    );
    const owners = await this.usersService.findByIds(
      [...new Set(nodes.map(({ ownerId }) => ownerId))],
      manager,
    );
    const ownersById = new Map(owners.map((owner) => [owner.id, owner]));

    const views = nodes.map((node) => {
      const nodeRoles = roles.get(node.id);
      const owner = ownersById.get(node.ownerId);

      if (!nodeRoles || !owner) {
        throw new Error(`User ${userId} has no access to node ${node.id}`);
      }

      return {
        ...nodeRoles,
        node,
        owner,
        isStarred: starredIds.has(node.id),
        isInOwnDrive: node.treeOwnerId === userId,
        canMove:
          !nodeRoles.isInTrash &&
          includesRole(nodeRoles.role, NodeRole.Editor) &&
          canTakeFromParent(node, userId, roles.get(node.parentId ?? '')?.role),
      };
    });

    // Last, because the rules above need the real parents.
    await this.hiddenParentsService.hide(manager, userId, nodes);

    return views;
  }
}
