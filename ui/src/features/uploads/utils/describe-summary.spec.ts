import { expect, test } from 'vitest';
import { ENGLISH } from '../../../messages/english.js';
import type { UploadSummary } from '../types.js';
import { describeSummary } from './describe-summary.js';

const DONE: UploadSummary = {
  doneCount: 2,
  failedCount: 0,
  pausedCount: 0,
  unfinishedCount: 0,
  percent: 100,
};

test('counts what is done when everything is', () => {
  expect(describeSummary(DONE, ENGLISH)).toBe(ENGLISH.uploadsDone(2));
});

test('counts what has failed once nothing is running', () => {
  expect(describeSummary({ ...DONE, failedCount: 1 }, ENGLISH)).toBe(
    ENGLISH.uploadsFailed(1),
  );
});

test('counts what is running before what has failed', () => {
  const summary = { ...DONE, failedCount: 1, pausedCount: 1 };

  expect(describeSummary({ ...summary, unfinishedCount: 3 }, ENGLISH)).toBe(
    ENGLISH.uploadsRunning(3),
  );
});

test('says that they are paused when all of them are', () => {
  const summary = { ...DONE, pausedCount: 3, unfinishedCount: 3 };

  expect(describeSummary(summary, ENGLISH)).toBe(ENGLISH.uploadsPaused(3));
});
