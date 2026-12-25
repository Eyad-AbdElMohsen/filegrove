import { LONG_REQUEST_TIMEOUT_MILLISECONDS } from '../../api/constants/request.constant.js';
import { FilegroveError } from '../../api/errors/filegrove.error.js';
import type { ApiClient } from '../../api/services/api-client.service.js';
import { retry } from '../../api/services/retry.service.js';
import type { Node, StartedUpload } from '../../api/types/model.type.js';
import { hasCode } from '../../api/utilities/has-code.utility.js';
import { PART_RETRY_DELAYS_MILLISECONDS } from '../constants/upload.constant.js';
import type { UploadPlan, UploadRunOptions } from '../types/upload.type.js';
import { PartUrlsService } from './part-urls.service.js';
import { sendPart } from './send-part.service.js';
import { UploadStartService } from './upload-start.service.js';

/** One file on its way to the storage. It remembers how far it came. */
export class Upload {
  private started: StartedUpload | null = null;

  private readonly uploadStart: UploadStartService;

  private readonly partUrls: PartUrlsService;

  private sentPartCount = 0;

  /** Settles when the last run has ended, however it ended. */
  private lastRun: Promise<unknown> = Promise.resolve();

  private stopping = new AbortController();

  constructor(
    private readonly api: ApiClient,
    private readonly closed: AbortSignal,
    private readonly plan: UploadPlan,
  ) {
    this.uploadStart = new UploadStartService(plan.start);
    this.partUrls = new PartUrlsService(api);
  }

  /** The id at Filegrove. Null before the start and after `cancel`. */
  get id(): string | null {
    return this.started?.id ?? null;
  }

  /**
   * Sends the file and returns the node. To pause, abort the signal. To go on
   * after that or after a failure, call it again. It waits for a run that has
   * not ended yet.
   */
  run(options: UploadRunOptions = {}): Promise<Node> {
    const work = this.lastRun.then(() => this.runNow(options));
    this.lastRun = work.catch(() => undefined);

    return work;
  }

  /**
   * Stops, and frees the space that Filegrove keeps for the file. Otherwise
   * that happens after 7 days. Can be called again when it fails.
   */
  async cancel(): Promise<void> {
    this.stopping.abort(
      new DOMException('The upload is cancelled', 'AbortError'),
    );
    await this.lastRun;
    this.stopping = new AbortController();
    await this.giveUp();
  }

  private async runNow({
    signal,
    onProgress,
  }: UploadRunOptions): Promise<Node> {
    const anySignal = AbortSignal.any([
      this.closed,
      this.stopping.signal,
      ...(signal ? [signal] : []),
    ]);
    const report = (sentBytes: number): void => {
      onProgress?.({ sentBytes, totalBytes: this.plan.content.size });
    };
    anySignal.throwIfAborted();

    try {
      const upload = this.started ?? (await this.start(anySignal));
      await this.sendParts(upload, anySignal, report);
      const node = await retry(() => this.complete(upload), anySignal);
      this.plan.onComplete(node);

      return node;
    } catch (error) {
      if (isLost(error)) {
        // The next run starts from the beginning.
        await this.giveUp().catch(() => undefined);
        report(0);
      }

      throw error;
    }
  }

  private async giveUp(): Promise<void> {
    try {
      this.started ??= await this.uploadStart.recover();

      if (this.started) {
        await this.api.request('delete', '/v1/uploads/{uploadId}', {
          path: { uploadId: this.started.id },
        });
      }
    } catch (error) {
      if (!isLost(error)) {
        throw error;
      }
    }

    this.started = null;
    this.sentPartCount = 0;
    this.partUrls.forget();
    this.uploadStart.reset();
  }

  private async start(signal: AbortSignal): Promise<StartedUpload> {
    this.started = await this.uploadStart.start(signal);
    this.partUrls.remember(this.started.parts);

    return this.started;
  }

  private async sendParts(
    upload: StartedUpload,
    signal: AbortSignal,
    report: (sentBytes: number) => void,
  ): Promise<void> {
    signal.throwIfAborted();

    while (this.sentPartCount < upload.partCount) {
      // eslint-disable-next-line no-await-in-loop -- one part after another
      await this.sendNextPart(upload, signal, report);
      signal.throwIfAborted();
    }
  }

  private async sendNextPart(
    upload: StartedUpload,
    signal: AbortSignal,
    report: (sentBytes: number) => void,
  ): Promise<void> {
    const start = this.sentPartCount * upload.partSizeBytes;
    const part = this.plan.content.slice(start, start + upload.partSizeBytes);

    await retry(
      async () => {
        const url = await this.partUrls.get(
          upload,
          this.sentPartCount + 1,
          signal,
        );

        try {
          await sendPart(url, part, signal, (sentBytes) => {
            report(start + sentBytes);
          });
        } catch (error) {
          // Nothing of the part is kept, and the next try gets new URLs.
          report(start);
          this.partUrls.forget();
          signal.throwIfAborted();
          await requireReadable(part);

          throw error;
        }
      },
      signal,
      PART_RETRY_DELAYS_MILLISECONDS,
    );

    this.sentPartCount += 1;
    report(start + part.size);
  }

  /**
   * Core allows it twice, so a lost answer does no harm. It cannot be paused,
   * because the file may be there already.
   */
  private complete({ id }: StartedUpload): Promise<Node> {
    return this.api.request('post', '/v1/uploads/{uploadId}/complete', {
      path: { uploadId: id },
      timeoutMilliseconds: LONG_REQUEST_TIMEOUT_MILLISECONDS,
    });
  }
}

/** Core or the storage no longer has what was sent. */
function isLost(error: unknown): boolean {
  return hasCode(
    error,
    'REQUEST_ID_USED',
    'UPLOAD_INCOMPLETE',
    'UPLOAD_NOT_FOUND',
  );
}

/**
 * A file that was changed or removed after the user chose it cannot be read,
 * but the request only says that the network failed.
 */
async function requireReadable(part: Blob): Promise<void> {
  try {
    await part.slice(0, 1).arrayBuffer();
  } catch (error) {
    throw new FilegroveError('FILE_CHANGED', { cause: error });
  }
}
