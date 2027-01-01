import type { UploadItem, UploadSummary } from '../types.js';

export function summarizeUploads(items: readonly UploadItem[]): UploadSummary {
  const doneCount = countStatus(items, 'done');
  const failedCount = countStatus(items, 'failed');
  const totalBytes = sum(items.map(({ sizeBytes }) => sizeBytes));
  const sentBytes = sum(items.map((item) => item.sentBytes));

  return {
    doneCount,
    failedCount,
    pausedCount: countStatus(items, 'paused'),
    unfinishedCount: items.length - doneCount - failedCount,
    // Empty files have nothing to send.
    percent: totalBytes === 0 ? 0 : (sentBytes / totalBytes) * 100,
  };
}

function countStatus(
  items: readonly UploadItem[],
  status: UploadItem['status'],
): number {
  return items.filter((item) => item.status === status).length;
}

function sum(numbers: number[]): number {
  let total = 0;

  for (const number of numbers) {
    total += number;
  }

  return total;
}
