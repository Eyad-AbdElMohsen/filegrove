import { Module } from '@nestjs/common';
import { PermissionsModule } from '../permissions/permissions.module.js';
import { StorageController } from './controllers/storage.controller.js';
import { StorageUsageQuery } from './queries/storage-usage.query.js';
import { StoredFilesPageQuery } from './queries/stored-files-page.query.js';
import { QuotaService } from './services/quota.service.js';
import { StoredFilesService } from './services/stored-files.service.js';

@Module({
  imports: [PermissionsModule],
  controllers: [StorageController],
  providers: [
    QuotaService,
    StorageUsageQuery,
    StoredFilesPageQuery,
    StoredFilesService,
  ],
  exports: [QuotaService],
})
export class QuotaModule {}
