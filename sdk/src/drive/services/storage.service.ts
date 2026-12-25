import type { StorageUsage, StoredFile } from '../../api/types/model.type.js';
import type { CallOptions, Page } from '../../api/types/page.type.js';
import type { DriveContext } from '../types/drive-context.type.js';
import type { StoredFileOptions } from '../types/storage-options.type.js';

/** What the files of the user take up. */
export class StorageService {
  constructor(private readonly context: DriveContext) {}

  getUsage({ signal }: CallOptions = {}): Promise<StorageUsage> {
    return this.context.api.request('get', '/v1/storage/usage', { signal });
  }

  /** Every file that counts, by size. */
  listFiles({ order, limit, cursor, signal }: StoredFileOptions = {}): Promise<
    Page<StoredFile>
  > {
    return this.context.api.request('get', '/v1/storage/files', {
      query: { order, limit, cursor },
      signal,
    });
  }
}
