import type { CallOptions } from '../../api/types/page.type.js';
import type { Node, StartedUpload } from '../../api/types/model.type.js';

export interface UploadProgress {
  sentBytes: number;
  totalBytes: number;
}

export interface UploadRunOptions extends CallOptions {
  /** Goes back to an earlier value when a part has to be sent again. */
  onProgress?: (progress: UploadProgress) => void;
}

export interface UploadInput {
  /** Needed for everything that is not a `File`. */
  name?: string;
  /** Left out or null for the top of the drive. */
  parentId?: string | null;
  /** The type of the `Blob` by default. */
  mimeType?: string;
}

export interface ReplaceInput {
  /** The `contentId` you last saw. Without it, newer content is replaced too. */
  contentId?: string;
  /** The type of the `Blob` by default. */
  mimeType?: string;
}

export type UploadOptions = UploadInput & UploadRunOptions;

export type ReplaceOptions = ReplaceInput & UploadRunOptions;

/** What core needs to start. The same id always gives the same upload. */
export type StartRequest = (requestId: string) => Promise<StartedUpload>;

/** The content, and what to do with it. */
export interface UploadPlan {
  content: Blob;
  start: StartRequest;
  onComplete: (node: Node) => void;
}
