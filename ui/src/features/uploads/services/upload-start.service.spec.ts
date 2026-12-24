import { describe, expect, it, vi } from 'vitest';
import { FilegroveApiError } from '../../../api/errors/filegrove-api.error.js';
import type { FailureCode } from '../../../api/types/api-client.type.js';
import type { StartRequest } from '../types/new-upload.type.js';
import { UploadStartService } from './upload-start.service.js';

vi.mock('../constants/upload.constant.js', () => ({
  RETRY_DELAYS_MILLISECONDS: [0, 0],
}));

const UPLOAD = {
  id: 'upload',
  partSizeBytes: 4,
  partCount: 1,
  expiresAt: '2026-01-05T10:00:00.000Z',
  parts: [],
};
const { signal } = new AbortController();

/** Fails with each code in turn, and then answers with the upload. */
function createStart(...codes: FailureCode[]): {
  requestIds: string[];
  start: UploadStartService;
} {
  const requestIds: string[] = [];
  const sendRequest: StartRequest = (requestId) => {
    const code = codes[requestIds.length];
    requestIds.push(requestId);

    return code
      ? Promise.reject(new FilegroveApiError(code, null, []))
      : Promise.resolve(UPLOAD);
  };
  const start = new UploadStartService({
    action: 'upload',
    file: new File([], 'plan.txt'),
    fileName: 'plan.txt',
    prepare: () => Promise.resolve(sendRequest),
  });

  return { requestIds, start };
}

describe('UploadStartService', () => {
  it('asks again with the same id when an answer is lost', async () => {
    const { requestIds, start } = createStart(
      'NETWORK_FAILED',
      'NETWORK_FAILED',
    );

    await expect(start.start(signal)).resolves.toBe(UPLOAD);

    expect(requestIds).toHaveLength(3);
    expect(new Set(requestIds).size).toBe(1);
  });

  it('keeps the id when the user tries again', async () => {
    const { requestIds, start } = createStart(
      'NETWORK_FAILED',
      'NETWORK_FAILED',
      'NETWORK_FAILED',
    );
    await expect(start.start(signal)).rejects.toMatchObject({
      code: 'NETWORK_FAILED',
    });

    await start.start(signal);

    expect(new Set(requestIds).size).toBe(1);
  });

  it('takes a new id after a reset', async () => {
    const { requestIds, start } = createStart();
    await start.start(signal);

    start.reset();
    await start.start(signal);

    expect(new Set(requestIds).size).toBe(2);
  });

  it('finds the upload whose answer was lost, also after a refusal', async () => {
    const { requestIds, start } = createStart(
      'NETWORK_FAILED',
      'TOO_MANY_REQUESTS',
    );
    await expect(start.start(signal)).rejects.toMatchObject({
      code: 'TOO_MANY_REQUESTS',
    });

    await expect(start.recover()).resolves.toBe(UPLOAD);

    expect(new Set(requestIds).size).toBe(1);
  });

  it('sends nothing to find an upload that core has refused', async () => {
    const { requestIds, start } = createStart('QUOTA_EXCEEDED');
    await expect(start.start(signal)).rejects.toMatchObject({
      code: 'QUOTA_EXCEEDED',
    });

    await expect(start.recover()).resolves.toBeNull();

    expect(requestIds).toHaveLength(1);
  });
});
