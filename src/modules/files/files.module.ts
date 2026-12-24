import { Module } from '@nestjs/common';
import { NodesModule } from './nodes/nodes.module.js';
import { SharingModule } from './sharing/sharing.module.js';

@Module({ imports: [NodesModule, SharingModule] })
export class FilesModule {}
