import { FilegroveApiError } from '../../../api/errors/filegrove-api.error.js';
import type {
  ApiClient,
  FailureCode,
  Schemas,
} from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import { MAX_SIGNED_PARTS_PER_REQUEST } from '../constants/upload.constant.js';
import type { FilegroveChange } from '../../../types/filegrove-change.type.js';
import type { NewUpload, UploadProgress } from '../types/new-upload.type.js';
import { retry } from './retry.service.js';
import { sendPart } from './send-part.service.js';
import { UploadStartService } from './upload-start.service.js';

/** Core or the storage no longer has what was sent. */
const LOST_CODES: FailureCode[] = [
  'REQUEST_ID_USED',
  'UPLOAD_INCOMPLETE',
  'UPLOAD_NOT_FOUND',
];

/** Uploads one file, and remembers how far it came. */
export class FileUploadService {
  private upload: Schemas['UploadResponseDto'] | null = null;

  private readonly uploadStart: UploadStartService;

  private partUrls = new Map<number, string>();

  private sentPartCount = 0;

  constructor(
    private readonly api: ApiClient,
    private readonly newUpload: NewUpload,
  ) {
    this.uploadStart = new UploadStartService(newUpload);
  }

  /** The id at core. Null before the start and after the end. */
  get uploadId(): string | null {
    return this.upload?.id ?? null;
  }

  /**
   * Starts, or goes on after the last part that was sent. Returns what has
   * changed in the drive.
   */
  async run(
    signal: AbortSignal,
    progress: UploadProgress,
  ): Promise<FilegroveChange> {
    try {
      const upload = this.upload ?? (await this.start(signal));
      await this.sendParts(upload, signal, progress);
      progress.onAllSent();

      return await retry(() => this.complete(upload), signal);
    } catch (error) {
      if (isLost(error)) {
        // The next run starts from the beginning.
        this.sentPartCount = 0;
        await this.discard().catch(() => undefined);
        progress.onSend(0);
      }

      throw error;
    }
  }

  /** Frees the space that core keeps for the file. Can be tried again. */
  async discard(): Promise<void> {
    try {
      this.upload ??= await this.uploadStart.recover();

      if (this.upload) {
        await this.api.DELETE('/v1/uploads/{uploadId}', {
          params: { path: { uploadId: this.upload.id } },
        });
      }
    } catch (error) {
      if (!isLost(error)) {
        throw error;
      }
    }

    this.upload = null;
    this.partUrls.clear();
    this.uploadStart.reset();
  }

  private async start(
    signal: AbortSignal,
  ): Promise<Schemas['UploadResponseDto']> {
    this.upload = await this.uploadStart.start(signal);
    this.rememberUrls(this.upload.parts);

    return this.upload;
  }

  private async sendParts(
    upload: Schemas['UploadResponseDto'],
    signal: AbortSignal,
    { onSend }: UploadProgress,
  ): Promise<void> {
    signal.throwIfAborted();

    while (this.sentPartCount < upload.partCount) {
      // eslint-disable-next-line no-await-in-loop -- one part after another
      await this.sendNextPart(upload, signal, onSend);
      signal.throwIfAborted();
    }
  }

  private async sendNextPart(
    upload: Schemas['UploadResponseDto'],
    signal: AbortSignal,
    onSend: UploadProgress['onSend'],
  ): Promise<void> {
    const start = this.sentPartCount * upload.partSizeBytes;
    const part = this.newUpload.file.slice(start, start + upload.partSizeBytes);

    await retry(async () => {
      const url = await this.getNextPartUrl(upload, signal);

      try {
        await sendPart(url, part, signal, (sentBytes) => {
          onSend(start + sentBytes);
        });
      } catch (error) {
        // Nothing of the part is kept.
        onSend(start);
        // They last an hour, so the next try gets new ones.
        this.partUrls.clear();
        signal.throwIfAborted();
        await requireReadable(part);

        throw error;
      }
    }, signal);

    this.sentPartCount += 1;
    onSend(start + part.size);
  }

  private async getNextPartUrl(
    upload: Schemas['UploadResponseDto'],
    signal: AbortSignal,
  ): Promise<string> {
    const partNumber = this.sentPartCount + 1;

    if (!this.partUrls.has(partNumber)) {
      await this.signParts(upload, partNumber, signal);
    }

    const url = this.partUrls.get(partNumber);

    if (!url) {
      throw new Error(`Core did not sign part ${String(partNumber)}`);
    }

    return url;
  }

  private async signParts(
    { id, partCount }: Schemas['UploadResponseDto'],
    firstPartNumber: number,
    signal: AbortSignal,
  ): Promise<void> {
    const count = Math.min(
      MAX_SIGNED_PARTS_PER_REQUEST,
      partCount - firstPartNumber + 1,
    );
    const { parts } = getData(
      await this.api.POST('/v1/uploads/{uploadId}/parts', {
        params: { path: { uploadId: id } },
        body: {
          partNumbers: Array.from(
            { length: count },
            (_, index) => firstPartNumber + index,
          ),
        },
        signal,
      }),
    );

    this.rememberUrls(parts);
  }

  private rememberUrls(parts: Schemas['SignedPartResponseDto'][]): void {
    for (const { partNumber, url } of parts) {
      this.partUrls.set(partNumber, url);
    }
  }

  /** Core allows it twice, so a lost answer does no harm. */
  private async complete(
    upload: Schemas['UploadResponseDto'],
  ): Promise<FilegroveChange> {
    const { id } = getData(
      await this.api.POST('/v1/uploads/{uploadId}/complete', {
        params: { path: { uploadId: upload.id } },
      }),
    );

    return { action: this.newUpload.action, nodeIds: [id] };
  }
}

function isLost(error: unknown): boolean {
  return error instanceof FilegroveApiError && LOST_CODES.includes(error.code);
}

/**
 * Browsers refuse to read a file that was changed or removed after the user
 * chose it, but the request only says that the network failed.
 */
async function requireReadable(part: Blob): Promise<void> {
  try {
    await part.slice(0, 1).arrayBuffer();
  } catch (error) {
    throw new FilegroveApiError('FILE_CHANGED', null, [], { cause: error });
  }
}
