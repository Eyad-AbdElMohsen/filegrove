import type { ApiClient } from '../../api/services/api-client.service.js';
import type { SignedPart, StartedUpload } from '../../api/types/model.type.js';
import { MAX_SIGNED_PARTS_PER_REQUEST } from '../constants/upload.constant.js';

/** The signed URLs of an upload. They last an hour. */
export class PartUrlsService {
  private readonly urls = new Map<number, string>();

  constructor(private readonly api: ApiClient) {}

  remember(parts: SignedPart[]): void {
    for (const { partNumber, url } of parts) {
      this.urls.set(partNumber, url);
    }
  }

  forget(): void {
    this.urls.clear();
  }

  async get(
    upload: StartedUpload,
    partNumber: number,
    signal: AbortSignal,
  ): Promise<string> {
    if (!this.urls.has(partNumber)) {
      await this.sign(upload, partNumber, signal);
    }

    const url = this.urls.get(partNumber);

    if (!url) {
      throw new Error(`Filegrove did not sign part ${partNumber}`);
    }

    return url;
  }

  private async sign(
    { id, partCount }: StartedUpload,
    firstPartNumber: number,
    signal: AbortSignal,
  ): Promise<void> {
    const count = Math.min(
      MAX_SIGNED_PARTS_PER_REQUEST,
      partCount - firstPartNumber + 1,
    );
    const { parts } = await this.api.request(
      'post',
      '/v1/uploads/{uploadId}/parts',
      {
        path: { uploadId: id },
        body: {
          partNumbers: Array.from(
            { length: count },
            (_, index) => firstPartNumber + index,
          ),
        },
        signal,
      },
    );

    this.remember(parts);
  }
}
