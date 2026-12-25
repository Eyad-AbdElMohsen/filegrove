import type { OpenUpload } from '../../api/types/model.type.js';
import type {
  CallOptions,
  Page,
  PageOptions,
} from '../../api/types/page.type.js';
import type { DriveContext } from '../types/drive-context.type.js';

/** Uploads that are not complete, also those of an earlier visit. */
export class UploadsService {
  constructor(private readonly context: DriveContext) {}

  list({ limit, cursor, signal }: PageOptions = {}): Promise<Page<OpenUpload>> {
    return this.context.api.request('get', '/v1/uploads', {
      query: { limit, cursor },
      signal,
    });
  }

  /** Frees the space that Filegrove keeps for the file. */
  async cancel(uploadId: string, { signal }: CallOptions = {}): Promise<void> {
    await this.context.api.request('delete', '/v1/uploads/{uploadId}', {
      path: { uploadId },
      signal,
    });
  }
}
