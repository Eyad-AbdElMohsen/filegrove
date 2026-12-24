import { Module } from '@nestjs/common';
import { AuditModule } from './audit/audit.module.js';
import { DownloadsModule } from './downloads/downloads.module.js';
import { NodesModule } from './nodes/nodes.module.js';
import { OwnershipModule } from './ownership/ownership.module.js';
import { QuotaModule } from './quota/quota.module.js';
import { SearchModule } from './search/search.module.js';
import { ShareLinksModule } from './share-links/share-links.module.js';
import { SharingModule } from './sharing/sharing.module.js';
import { StarsModule } from './stars/stars.module.js';
import { TrashModule } from './trash/trash.module.js';
import { UploadsModule } from './uploads/uploads.module.js';

@Module({
  imports: [
    AuditModule,
    DownloadsModule,
    OwnershipModule,
    QuotaModule,
    NodesModule,
    SearchModule,
    ShareLinksModule,
    SharingModule,
    StarsModule,
    TrashModule,
    UploadsModule,
  ],
})
export class FilesModule {}
