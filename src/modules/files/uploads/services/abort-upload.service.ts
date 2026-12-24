import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StorageProvider } from '../../../storage/providers/storage.provider.js';
import { Upload } from '../entities/upload.entity.js';
import { OpenUploadsService } from './open-uploads.service.js';

@Injectable()
export class AbortUploadService {
  constructor(
    @InjectRepository(Upload) private readonly uploads: Repository<Upload>,
    private readonly openUploadsService: OpenUploadsService,
    private readonly storageProvider: StorageProvider,
  ) {}

  async abort(userId: string, uploadId: string): Promise<void> {
    const upload = await this.openUploadsService.require(userId, uploadId);

    // Storage goes first. If it fails, the row stays and the client can retry.
    await this.storageProvider.abortUpload({
      key: upload.storageKey,
      uploadId: upload.storageUploadId,
    });
    await this.uploads.delete({ id: upload.id });
  }
}
