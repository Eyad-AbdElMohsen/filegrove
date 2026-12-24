import { Module } from '@nestjs/common';
import { NodesModule } from './nodes/nodes.module.js';
import { OwnershipModule } from './ownership/ownership.module.js';
import { QuotaModule } from './quota/quota.module.js';
import { ShareLinksModule } from './share-links/share-links.module.js';
import { SharingModule } from './sharing/sharing.module.js';
import { TrashModule } from './trash/trash.module.js';
import { UploadsModule } from './uploads/uploads.module.js';

@Module({
  imports: [
    OwnershipModule,
    QuotaModule,
    NodesModule,
    ShareLinksModule,
    SharingModule,
    TrashModule,
    UploadsModule,
  ],
})
export class FilesModule {}
