import { retry } from '../../api/services/retry.service.js';
import type { StartedUpload } from '../../api/types/model.type.js';
import { isTemporaryFailure } from '../../api/utilities/is-temporary-failure.utility.js';
import type { StartRequest } from '../types/upload.type.js';
import { createRequestId } from './create-request-id.service.js';

/** Starts one upload at core, also when an answer gets lost on the way. */
export class UploadStartService {
  /** Core starts only one upload for all the requests with the same id. */
  private requestId = createRequestId();

  /** Core may have started an upload whose id never arrived. */
  private isUnanswered = false;

  constructor(private readonly sendRequest: StartRequest) {}

  start(signal: AbortSignal): Promise<StartedUpload> {
    return retry(() => this.request(), signal);
  }

  /** Returns the upload whose answer got lost. Asking again is the only way. */
  async recover(): Promise<StartedUpload | null> {
    return this.isUnanswered ? this.request() : null;
  }

  /** The next start is a new upload. */
  reset(): void {
    this.requestId = createRequestId();
    this.isUnanswered = false;
  }

  /** Has no signal, because core may start the upload without an answer. */
  private async request(): Promise<StartedUpload> {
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
