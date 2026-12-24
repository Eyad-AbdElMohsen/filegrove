import { Module } from '@nestjs/common';
import { NodesModule } from './nodes/nodes.module.js';

@Module({ imports: [NodesModule] })
export class FilesModule {}
