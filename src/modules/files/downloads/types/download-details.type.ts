import type { Download } from '../entities/download.entity.js';

export interface DownloadDetails {
  download: Download;
  /** Null until the zip is ready. */
  url: string | null;
}
