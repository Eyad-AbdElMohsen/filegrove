import { DownloadStatus } from '../enums/download-status.enum.js';
import type { DownloadDetails } from '../types/download-details.type.js';

export class DownloadResponseDto {
  id: string;

  status: DownloadStatus;

  /** Null until the status is `ready`. Ask again when it has expired. */
  url: string | null;

  /** When the zip is deleted. */
  expiresAt: Date;

  static fromDetails({ download, url }: DownloadDetails): DownloadResponseDto {
    return {
      id: download.id,
      status: download.status,
      url,
      expiresAt: download.expiresAt,
    };
  }
}
