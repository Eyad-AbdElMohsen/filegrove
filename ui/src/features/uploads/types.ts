import type { Upload } from '@filegrove/sdk';
import type { UploadStatus } from '../../shared/types.js';

/** What the user chose or dropped, with the folders on their computer. */
export type ChosenFiles = {
  files: ChosenFile[];

  /** Folders without anything inside. The others come with their files. */
  emptyFolderPaths: string[][];
};

export type ChosenFile = {
  file: File;

  /** Names of the folders above it, from the top. */
  folderPath: string[];
};

/** The parts of an upload of the SDK that we use. */
export type FileUpload = Pick<Upload, 'cancel' | 'id' | 'run'>;

/** A file for the queue. */
export type NewUpload = {
  fileName: string;
  sizeBytes: number;

  /** Creates missing folders first. Sends nothing of the file yet. */
  prepare: () => Promise<FileUpload>;
};

/** What the screen shows of one upload. */
export type UploadItem = {
  id: string;
  fileName: string;
  sizeBytes: number;
  sentBytes: number;
  status: UploadStatus;

  /** Only when it failed. */
  error: Error | null;
};

export type UploadSummary = {
  doneCount: number;
  failedCount: number;
  pausedCount: number;

  /** Every upload that is not done and has not failed. */
  unfinishedCount: number;

  /** How much is sent, from 0 to 100. */
  percent: number;
};
