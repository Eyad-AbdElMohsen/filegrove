import type { Readable } from 'node:stream';
import type { DownloadHeaders } from '../types/download-headers.type.js';
import type {
  PartToSign,
  SignedPart,
  StoredPart,
} from '../types/storage-part.type.js';
import type { StorageUpload } from '../types/storage-upload.type.js';

/**
 * What Filegrove needs from storage. Every upload is multipart, also with one
 * part, because the object cannot be written again after it is complete: the
 * signed URLs stop working at that moment.
 */
export abstract class StorageProvider {
  abstract startUpload(key: string): Promise<StorageUpload>;

  /** Makes URLs that let a client send parts straight to storage. */
  abstract signParts(
    upload: StorageUpload,
    parts: PartToSign[],
    expiresInSeconds: number,
  ): Promise<SignedPart[]>;

  /** Returns the parts that storage has, by part number. */
  abstract listParts(upload: StorageUpload): Promise<StoredPart[]>;

  /** Turns the parts into one object. */
  abstract completeUpload(
    upload: StorageUpload,
    parts: StoredPart[],
  ): Promise<void>;

  /** Deletes the parts. Does nothing when the upload is gone already. */
  abstract abortUpload(upload: StorageUpload): Promise<void>;

  /** Makes a URL that lets anyone who has it read the object. */
  abstract signDownload(
    key: string,
    headers: DownloadHeaders,
    expiresInSeconds: number,
  ): Promise<string>;

  abstract readObject(key: string): Promise<Readable>;

  /**
   * Stores a stream without keeping it in memory. The size may be a little
   * wrong, because it only decides how large the parts are.
   */
  abstract writeObject(
    key: string,
    content: Readable,
    approximateSizeBytes: number,
  ): Promise<void>;

  abstract hasObject(key: string): Promise<boolean>;

  /** Does nothing when there is no object. */
  abstract deleteObject(key: string): Promise<void>;
}
