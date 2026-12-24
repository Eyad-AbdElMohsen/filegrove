import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SchedulesModule } from '../../schedules/schedules.module.js';
import { StorageModule } from '../../storage/storage.module.js';
import { UsersModule } from '../../users/users.module.js';
import { AuditModule } from '../audit/audit.module.js';
import { DataModule } from '../data/data.module.js';
import { DownloadsModule } from '../downloads/downloads.module.js';
import { PermissionsModule } from '../permissions/permissions.module.js';
import { QuotaModule } from '../quota/quota.module.js';
import { RecentsModule } from '../recents/recents.module.js';
import { STORAGE_CLEANUP_QUEUE } from './constants/storage-cleanup.constant.js';
import { ContentController } from './controllers/content.controller.js';
import { UploadsController } from './controllers/uploads.controller.js';
import { Upload } from './entities/upload.entity.js';
import { StorageCleanupJob } from './jobs/storage-cleanup.job.js';
import { CloseUploadsQuery } from './queries/close-uploads.query.js';
import { AbortUploadService } from './services/abort-upload.service.js';
import { AssembleUploadService } from './services/assemble-upload.service.js';
import { CompleteUploadService } from './services/complete-upload.service.js';
import { CreateUploadService } from './services/create-upload.service.js';
import { OpenUploadsService } from './services/open-uploads.service.js';
import { ReplaceContentService } from './services/replace-content.service.js';
import { RepeatedUploadsService } from './services/repeated-uploads.service.js';
import { StartUploadService } from './services/start-upload.service.js';
import { StorageCleanupScheduleService } from './services/storage-cleanup-schedule.service.js';
import { StorageCleanupService } from './services/storage-cleanup.service.js';
import { UploadPartsService } from './services/upload-parts.service.js';
import { UploadRulesService } from './services/upload-rules.service.js';

@Module({
  imports: [
    AuditModule,
    DataModule,
    DownloadsModule,
    PermissionsModule,
    QuotaModule,
    RecentsModule,
    SchedulesModule,
    StorageModule,
    TypeOrmModule.forFeature([Upload]),
    UsersModule,
    BullModule.registerQueue({ name: STORAGE_CLEANUP_QUEUE }),
  ],
  controllers: [ContentController, UploadsController],
  providers: [
    CreateUploadService,
    ReplaceContentService,
    AbortUploadService,
    AssembleUploadService,
    CloseUploadsQuery,
    CompleteUploadService,
    OpenUploadsService,
    RepeatedUploadsService,
    StartUploadService,
    StorageCleanupJob,
    StorageCleanupScheduleService,
    StorageCleanupService,
    UploadPartsService,
    UploadRulesService,
  ],
})
export class UploadsModule {}
