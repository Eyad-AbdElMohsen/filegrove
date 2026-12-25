import { Module } from '@nestjs/common';
import { StorageModule } from '../storage/storage.module.js';
import { SharedPageController } from './controllers/shared-page.controller.js';
import { SharedPageService } from './services/shared-page.service.js';

@Module({
  imports: [StorageModule],
  controllers: [SharedPageController],
  providers: [SharedPageService],
})
export class SharedPageModule {}
