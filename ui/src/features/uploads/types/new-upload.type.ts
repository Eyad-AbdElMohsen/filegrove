import type { Schemas } from '../../../api/types/api-client.type.js';

/** Core answers the same id with the same upload. */
export type StartRequest = (
  requestId: string,
) => Promise<Schemas['UploadResponseDto']>;

/** A file for the queue. */
export interface NewUpload {
  action: 'replaceContent' | 'upload';
  file: File;
  fileName: string;

  /** Creates missing folders, and returns the request that starts the upload. */
  prepare: () => Promise<StartRequest>;
}

/** What `FileUploadService` tells while it works. */
export interface UploadProgress {
  onSend: (sentBytes: number) => void;
  onAllSent: () => void;
}
