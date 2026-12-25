import type { Upload } from '@filegrove/sdk';

/** The parts of an upload of the SDK that we use. */
export type FileUpload = Pick<Upload, 'cancel' | 'id' | 'run'>;

/** A file for the queue. */
export interface NewUpload {
  fileName: string;
  sizeBytes: number;

  /** Creates missing folders first. Sends nothing of the file yet. */
  prepare: () => Promise<FileUpload>;
}
