import type { Schemas } from '../../../api/types/api-client.type.js';

/** A file for the queue, and the request that starts its upload. */
export interface NewUpload {
  action: 'replaceContent' | 'upload';
  file: File;
  fileName: string;
  start: () => Promise<Schemas['UploadResponseDto']>;
}

/** What `FileUploadService` tells while it works. */
export interface UploadProgress {
  onSend: (sentBytes: number) => void;
  onAllSent: () => void;
}
