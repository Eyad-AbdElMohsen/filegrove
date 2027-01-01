import type { Messages } from '../../../messages/types.js';
import type { UploadSummary } from '../types.js';

/** One sentence about all uploads, for the title of their panel. */
export function describeSummary(
  { doneCount, failedCount, pausedCount, unfinishedCount }: UploadSummary,
  messages: Messages,
): string {
  if (unfinishedCount > 0) {
    return pausedCount === unfinishedCount
      ? messages.uploadsPaused(pausedCount)
      : messages.uploadsRunning(unfinishedCount);
  }

  return failedCount > 0
    ? messages.uploadsFailed(failedCount)
    : messages.uploadsDone(doneCount);
}
