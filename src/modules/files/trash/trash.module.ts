import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { SchedulesModule } from '../../schedules/schedules.module.js';
import { AuditModule } from '../audit/audit.module.js';
import { DataModule } from '../data/data.module.js';
import { OwnershipModule } from '../ownership/ownership.module.js';
import { PermissionsModule } from '../permissions/permissions.module.js';
import { TRASH_QUEUE } from './constants/trash.constant.js';
import { TrashController } from './controllers/trash.controller.js';
import { TrashCleanupJob } from './jobs/trash-cleanup.job.js';
import { DeleteSubtreesQuery } from './queries/delete-subtrees.query.js';
import { ExpiredTrashQuery } from './queries/expired-trash.query.js';
import { ForeignItemsQuery } from './queries/foreign-items.query.js';
import { SubtreeSizeQuery } from './queries/subtree-size.query.js';
import { TrashedParentsQuery } from './queries/trashed-parents.query.js';
import { DeleteNodesService } from './services/delete-nodes.service.js';
import { RemoveNodesService } from './services/remove-nodes.service.js';
import { RestoreNodesService } from './services/restore-nodes.service.js';
import { TrashAccessService } from './services/trash-access.service.js';
import { TrashCleanupService } from './services/trash-cleanup.service.js';
import { TrashNodesService } from './services/trash-nodes.service.js';
import { TrashScheduleService } from './services/trash-schedule.service.js';

@Module({
  imports: [
    AuditModule,
    DataModule,
    OwnershipModule,
    PermissionsModule,
    SchedulesModule,
    BullModule.registerQueue({ name: TRASH_QUEUE }),
  ],
  controllers: [TrashController],
  providers: [
    DeleteNodesService,
    DeleteSubtreesQuery,
    ExpiredTrashQuery,
    ForeignItemsQuery,
    RemoveNodesService,
    RestoreNodesService,
    SubtreeSizeQuery,
    TrashAccessService,
    TrashCleanupJob,
    TrashCleanupService,
    TrashNodesService,
    TrashScheduleService,
    TrashedParentsQuery,
  ],
})
export class TrashModule {}
