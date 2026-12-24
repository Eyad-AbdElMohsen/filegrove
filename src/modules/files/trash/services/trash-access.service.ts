import { HttpStatus, Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import type { Node } from '../../data/entities/node.entity.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';

@Injectable()
export class TrashAccessService {
  constructor(private readonly nodeAccessService: NodeAccessService) {}

  /** Loads nodes that the user owns and that are all in trash. */
  async requireOwnTrash(
    manager: EntityManager,
    userId: string,
    nodeIds: string[],
  ): Promise<Node[]> {
    const visibleNodes = await this.nodeAccessService.requireVisibleNodes(
      manager,
      userId,
      nodeIds,
      NodeRole.Owner,
    );

    if (visibleNodes.some(({ isInTrash }) => !isInTrash)) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.NotInTrash,
        'The item is not in trash.',
      );
    }

    return visibleNodes.map(({ node }) => node);
  }
}
