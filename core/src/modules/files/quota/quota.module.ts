import { Module } from '@nestjs/common';
import { UsersModule } from '../../users/users.module.js';
import { NodesModule } from '../nodes/nodes.module.js';
import { StorageController } from './controllers/storage.controller.js';
import { UserDetailsController } from './controllers/user-details.controller.js';
import { StorageUsageQuery } from './queries/storage-usage.query.js';
import { StoredFilesPageQuery } from './queries/stored-files-page.query.js';
import { UserDetailsQuery } from './queries/user-details.query.js';
import { QuotaService } from './services/quota.service.js';
import { StoredFilesService } from './services/stored-files.service.js';
import { UserDetailsService } from './services/user-details.service.js';

@Module({
  imports: [NodesModule, UsersModule],
  controllers: [StorageController, UserDetailsController],
  providers: [
    QuotaService,
    StorageUsageQuery,
    StoredFilesPageQuery,
    StoredFilesService,
    UserDetailsQuery,
    UserDetailsService,
  ],
  exports: [QuotaService],
})
export class QuotaModule {}
