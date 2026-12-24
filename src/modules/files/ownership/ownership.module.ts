import { Module } from '@nestjs/common';
import { UsersModule } from '../../users/users.module.js';
import { AuditModule } from '../audit/audit.module.js';
import { DataModule } from '../data/data.module.js';
import { PermissionsModule } from '../permissions/permissions.module.js';
import { QuotaModule } from '../quota/quota.module.js';
import { DriveTransferController } from './controllers/drive-transfer.controller.js';
import { OwnershipInvitationsController } from './controllers/ownership-invitations.controller.js';
import { ChangeOwnerQuery } from './queries/change-owner.query.js';
import { DeleteInvitationsQuery } from './queries/delete-invitations.query.js';
import { InvitationPageQuery } from './queries/invitation-page.query.js';
import { AcceptInvitationService } from './services/accept-invitation.service.js';
import { EndInvitationService } from './services/end-invitation.service.js';
import { ListInvitationsService } from './services/list-invitations.service.js';
import { OpenInvitationsService } from './services/open-invitations.service.js';
import { SendInvitationService } from './services/send-invitation.service.js';
import { TransferDriveService } from './services/transfer-drive.service.js';

@Module({
  imports: [
    AuditModule,
    DataModule,
    PermissionsModule,
    QuotaModule,
    UsersModule,
  ],
  controllers: [DriveTransferController, OwnershipInvitationsController],
  providers: [
    AcceptInvitationService,
    ChangeOwnerQuery,
    DeleteInvitationsQuery,
    EndInvitationService,
    InvitationPageQuery,
    ListInvitationsService,
    OpenInvitationsService,
    SendInvitationService,
    TransferDriveService,
  ],
  exports: [DeleteInvitationsQuery],
})
export class OwnershipModule {}
