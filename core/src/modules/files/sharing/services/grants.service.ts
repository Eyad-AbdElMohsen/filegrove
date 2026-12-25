import { HttpStatus, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import type { User } from '../../../users/entities/user.entity.js';
import { UsersService } from '../../../users/services/users.service.js';
import { AuditAction } from '../../audit/enums/audit-action.enum.js';
import { AuditService } from '../../audit/services/audit.service.js';
import { DriveLocksService } from '../../data/services/drive-locks.service.js';
import { NodeGrant } from '../../permissions/entities/node-grant.entity.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessQuery } from '../../permissions/queries/node-access.query.js';
import { HiddenParentsService } from '../../permissions/services/hidden-parents.service.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import type { NodeAccess } from '../../permissions/types/node-access.type.js';
import type { RoleSource } from '../../permissions/types/role-source.type.js';
import type { GrantParamsDto } from '../dtos/grant-params.dto.js';

@Injectable()
export class GrantsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly driveLocksService: DriveLocksService,
    private readonly nodeAccessService: NodeAccessService,
    private readonly nodeAccessQuery: NodeAccessQuery,
    private readonly hiddenParentsService: HiddenParentsService,
    private readonly usersService: UsersService,
    private readonly auditService: AuditService,
  ) {}

  /** Gives a user a direct role, or changes the one they have. */
  set(
    actor: User,
    { nodeId, userId: externalId }: GrantParamsDto,
    role: NodeRole,
  ): Promise<RoleSource | null> {
    return this.dataSource.transaction(async (manager) => {
      await this.driveLocksService.lockForNodes(manager, [nodeId]);
      await this.nodeAccessService.requireOwnRole(
        manager,
        actor.id,
        nodeId,
        NodeRole.Editor,
      );

      const { id: userId } = await this.usersService.getByExternalId(
        externalId,
        manager,
      );
      const currentAccess = await this.findAccess(manager, nodeId, userId);

      if (currentAccess?.isFromOwnership) {
        throw this.createOwnerRoleException();
      }

      await manager.upsert(NodeGrant, { nodeId, userId, role }, [
        'nodeId',
        'userId',
      ]);
      await this.auditService.record(manager, {
        action: AuditAction.GrantSet,
        actorId: actor.id,
        nodeIds: [nodeId],
        metadata: {
          userId: externalId,
          role,
          previousRole: currentAccess?.role ?? null,
        },
      });

      return this.describe(
        manager,
        actor,
        await this.findAccess(manager, nodeId, userId),
      );
    });
  }

  /**
   * Removes a direct role and returns the access that is left, which can come
   * from a folder above. Users can also remove their own role. It succeeds when
   * there was no access, so it is safe to repeat.
   */
  remove(
    actor: User,
    { nodeId, userId: externalId }: GrantParamsDto,
  ): Promise<RoleSource | null> {
    const requiredRole =
      externalId === actor.externalId ? NodeRole.Viewer : NodeRole.Editor;

    return this.dataSource.transaction(async (manager) => {
      await this.driveLocksService.lockForNodes(manager, [nodeId]);
      await this.nodeAccessService.requireOwnRole(
        manager,
        actor.id,
        nodeId,
        requiredRole,
      );

      const { id: userId } = await this.usersService.getByExternalId(
        externalId,
        manager,
      );
      const grant = await manager.findOneBy(NodeGrant, { nodeId, userId });

      if (!grant) {
        const access = await this.findAccess(manager, nodeId, userId);

        if (access) {
          throw this.createNoDirectRoleException(
            access,
            await this.describe(manager, actor, access),
          );
        }

        return null;
      }

      await manager.delete(NodeGrant, { nodeId, userId });
      await this.auditService.record(manager, {
        action: AuditAction.GrantRemoved,
        actorId: actor.id,
        nodeIds: [nodeId],
        metadata: { userId: externalId, previousRole: grant.role },
      });

      return this.describe(
        manager,
        actor,
        await this.findAccess(manager, nodeId, userId),
      );
    });
  }

  private async findAccess(
    manager: EntityManager,
    nodeId: string,
    userId: string,
  ): Promise<NodeAccess | null> {
    const [access] = await this.nodeAccessQuery.findForUser(
      manager,
      [nodeId],
      userId,
    );

    return access ?? null;
  }

  /** What the actor may know about the access of someone else. */
  private async describe(
    manager: EntityManager,
    actor: User,
    access: NodeAccess | null,
  ): Promise<RoleSource | null> {
    const [source = null] = await this.hiddenParentsService.hideSources(
      manager,
      actor.id,
      access ? [access] : [],
    );

    return source;
  }

  private createNoDirectRoleException(
    access: NodeAccess,
    source: RoleSource | null,
  ): AppException {
    if (access.isFromOwnership) {
      return this.createOwnerRoleException();
    }

    return new AppException(
      HttpStatus.CONFLICT,
      ErrorCode.InheritedRole,
      'The role comes from a folder above. Remove it there.',
      source?.sourceNodeId ? [source.sourceNodeId] : [],
    );
  }

  private createOwnerRoleException(): AppException {
    return new AppException(
      HttpStatus.CONFLICT,
      ErrorCode.OwnerRoleFixed,
      'The role of an owner cannot change.',
    );
  }
}
