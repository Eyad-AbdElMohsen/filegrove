import { Module } from '@nestjs/common';
import { NodesModule } from './nodes/nodes.module.js';
import { SharingModule } from './sharing/sharing.module.js';
import { TrashModule } from './trash/trash.module.js';

@Module({ imports: [NodesModule, SharingModule, TrashModule] })
export class FilesModule {}
