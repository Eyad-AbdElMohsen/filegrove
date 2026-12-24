import { Module } from '@nestjs/common';
import { S3StorageProvider } from './providers/s3-storage.provider.js';
import { StorageProvider } from './providers/storage.provider.js';

@Module({
  providers: [{ provide: StorageProvider, useClass: S3StorageProvider }],
  exports: [StorageProvider],
})
export class StorageModule {}
