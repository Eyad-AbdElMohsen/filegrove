export type UploadStatus =
  'waiting' | 'sending' | 'finishing' | 'paused' | 'failed' | 'done';

/** What the screen shows of one upload. */
export interface UploadItem {
  id: string;
  fileName: string;
  sizeBytes: number;
  sentBytes: number;
  status: UploadStatus;

  /** Only when it failed. */
  error: Error | null;
}

export interface UploadSummary {
  doneCount: number;
  failedCount: number;
  pausedCount: number;

  /** Every upload that is not done and has not failed. */
  unfinishedCount: number;

  /** How much is sent, from 0 to 100. */
  percent: number;
}
