import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { StorageModule } from '../../storage/storage.module.js';
import { PermissionsModule } from '../permissions/permissions.module.js';
import { RecentsModule } from '../recents/recents.module.js';
import { ZIP_QUEUE } from './constants/download.constant.js';
import { DownloadsController } from './controllers/downloads.controller.js';
import { FileDownloadController } from './controllers/file-download.controller.js';
import { ZipJob } from './jobs/zip.job.js';
import { ExpireDownloadsQuery } from './queries/expire-downloads.query.js';
import { ZipItemsQuery } from './queries/zip-items.query.js';
import { BuildZipService } from './services/build-zip.service.js';
import { CreateDownloadService } from './services/create-download.service.js';
import { DownloadFileService } from './services/download-file.service.js';
import { FileUrlsService } from './services/file-urls.service.js';
import { FindDownloadService } from './services/find-download.service.js';
import { ZipContentsService } from './services/zip-contents.service.js';
import { ZipStreamService } from './services/zip-stream.service.js';

@Module({
  imports: [
    PermissionsModule,
    RecentsModule,
    StorageModule,
    BullModule.registerQueue({ name: ZIP_QUEUE }),
  ],
  controllers: [DownloadsController, FileDownloadController],
  providers: [
    BuildZipService,
    CreateDownloadService,
    DownloadFileService,
    ExpireDownloadsQuery,
    FileUrlsService,
    FindDownloadService,
    ZipContentsService,
    ZipItemsQuery,
    ZipJob,
    ZipStreamService,
  ],
  exports: [ExpireDownloadsQuery, FileUrlsService],
})
export class DownloadsModule {}
