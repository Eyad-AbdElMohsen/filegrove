import type { Schemas } from '../../../api/types/api-client.type.js';
import type { NewUpload, StartRequest } from '../types/new-upload.type.js';
import { isTemporaryFailure } from '../utilities/is-temporary-failure.utility.js';
import { createRequestId } from './create-request-id.service.js';
import { retry } from './retry.service.js';

/** Starts one upload at core, also when an answer gets lost on the way. */
export class UploadStartService {
  private sendRequest: StartRequest | null = null;

  /** Core starts only one upload for all the requests with the same id. */
  private requestId = createRequestId();

  /** Core may have started an upload whose id never arrived. */
  private isUnanswered = false;

  constructor(private readonly newUpload: NewUpload) {}

  async start(signal: AbortSignal): Promise<Schemas['UploadResponseDto']> {
    this.sendRequest ??= await this.newUpload.prepare();
    signal.throwIfAborted();

    return retry(() => this.request(), signal);
  }

  /** Returns the upload whose answer got lost. Asking again is the only way. */
  async recover(): Promise<Schemas['UploadResponseDto'] | null> {
    return this.isUnanswered ? this.request() : null;
  }

  /** The next start is a new upload. */
  reset(): void {
    this.requestId = createRequestId();
    this.isUnanswered = false;
  }

  /** Has no signal, because core may start the upload without an answer. */
  private async request(): Promise<Schemas['UploadResponseDto']> {
    if (!this.sendRequest) {
      throw new Error('The upload is not prepared');
    }

    try {
      const upload = await this.sendRequest(this.requestId);
      this.isUnanswered = false;

      return upload;
    } catch (error) {
      // A refusal says nothing about an earlier request without an answer.
      this.isUnanswered ||= isTemporaryFailure(error);

      throw error;
    }
  }
}
