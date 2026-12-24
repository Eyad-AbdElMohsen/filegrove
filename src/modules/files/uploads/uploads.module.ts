import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StorageModule } from '../../storage/storage.module.js';
import { PermissionsModule } from '../permissions/permissions.module.js';
import { UploadsController } from './controllers/uploads.controller.js';
import { Upload } from './entities/upload.entity.js';
import { AbortUploadService } from './services/abort-upload.service.js';
import { OpenUploadsService } from './services/open-uploads.service.js';
import { StartUploadService } from './services/start-upload.service.js';
import { UploadPartsService } from './services/upload-parts.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Upload]),
    PermissionsModule,
    StorageModule,
  ],
  controllers: [UploadsController],
  providers: [
    AbortUploadService,
    OpenUploadsService,
    StartUploadService,
    UploadPartsService,
  ],
})
export class UploadsModule {}
