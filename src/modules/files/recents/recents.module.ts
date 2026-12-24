import { Module } from '@nestjs/common';
import { RecentsService } from './services/recents.service.js';

@Module({
  providers: [RecentsService],
  exports: [RecentsService],
})
export class RecentsModule {}
