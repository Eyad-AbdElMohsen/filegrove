import { delay, http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createErrorResponse } from '../../../../test/mocks/create-error-response.js';
import { API_URL, mockCore } from '../../../../test/mocks/mock-core.js';
import {
  answerStart,
  failComplete,
  mockUploads,
} from '../../../../test/mocks/mock-uploads.js';
import { STORAGE_URL } from '../../../../test/mocks/storage-url.constant.js';
import { createApiClient } from '../../../api/services/api-client.service.js';
import type { UploadItem } from '../types/upload-item.type.js';
import { UploadQueueService } from './upload-queue.service.js';

vi.mock('../constants/upload.constant.js', () => ({
  MAX_SIGNED_PARTS_PER_REQUEST: 2,
  MAX_SILENCE_MILLISECONDS: 300,
  MAX_UPLOADS_AT_ONCE: 3,
  RETRY_DELAYS_MILLISECONDS: [0, 0],
  SCREEN_UPDATE_MILLISECONDS: 0,
}));

const onItemsChange = vi.fn();
const onFailure = vi.fn();
let requests: string[] = [];
let queue: UploadQueueService;

function addFile(content: string, name = 'plan.txt'): void {
  void queue.addFiles(
    {
      files: [{ file: new File([content], name), folderPath: [] }],
      emptyFolderPaths: [],
    },
    null,
  );
}

function getOnlyItem(): UploadItem | undefined {
  return queue.list.getItems()[0];
}

function answerStartLater(): void {
  mockCore.use(
    http.post(`${API_URL}/v1/uploads`, async () => {
      requests.push('start');
      await delay(50);

      return answerStart(1);
    }),
  );
}

async function waitForStatus(status: UploadItem['status']): Promise<void> {
  await expect.poll(() => getOnlyItem()?.status).toBe(status);
}

beforeEach(() => {
  requests = [];
  mockUploads(requests);
  queue = new UploadQueueService(
    createApiClient(API_URL, () => Promise.resolve('token')),
    onItemsChange,
    onFailure,
  );
  queue.open();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('UploadQueueService', () => {
  it('sends the parts in order, and asks for more URLs when it needs them', async () => {
    addFile('aaaabbbbccccd');

    await waitForStatus('done');

    expect(requests).toEqual([
      'start plan.txt in null',
      'part-1 aaaa',
      'part-2 bbbb',
      'sign 3,4',
      'part-3 cccc',
      'part-4 d',
      'complete',
    ]);
    expect(getOnlyItem()?.sentBytes).toBe(13);
    expect(onItemsChange).toHaveBeenCalledExactlyOnceWith({
      action: 'upload',
      nodeIds: ['new-file'],
    });
  });

  it('sends one empty part for an empty file', async () => {
    addFile('');

    await waitForStatus('done');

    expect(requests).toEqual(['start plan.txt in null', 'part-1 ', 'complete']);
  });

  it('gets new URLs when the storage refuses one', async () => {
    mockCore.use(
      http.put(
        `${STORAGE_URL}/part-2`,
        () => new HttpResponse(null, { status: 403 }),
        { once: true },
      ),
    );
    addFile('aaaabbbb');

    await waitForStatus('done');

    expect(requests).toEqual([
      'start plan.txt in null',
      'part-1 aaaa',
      'sign 2',
      'part-2 bbbb',
      'complete',
    ]);
  });

  it('goes on after the last part when it was paused', async () => {
    mockCore.use(
      http.put(`${STORAGE_URL}/part-2`, () => delay('infinite'), {
        once: true,
      }),
    );
    addFile('aaaabbbb');
    await expect.poll(() => requests).toContain('part-1 aaaa');
    await expect.poll(() => getOnlyItem()?.sentBytes).toBe(4);

    queue.pause('1');
    await waitForStatus('paused');
    queue.resume('1');
    await waitForStatus('done');

    expect(
      requests.filter((request) => request === 'part-1 aaaa'),
    ).toHaveLength(1);
    expect(
      requests.filter((request) => request.startsWith('start')),
    ).toHaveLength(1);
    expect(onFailure).not.toHaveBeenCalled();
  });

  it('starts only once when it is paused and resumed before core answers', async () => {
    answerStartLater();
    addFile('a');
    await expect.poll(() => requests).toEqual(['start']);

    queue.pause('1');
    queue.resume('1');
    await waitForStatus('done');

    expect(requests).toEqual(['start', 'part-1 a', 'complete']);
  });

  it('frees the space of an upload that is canceled before core answers', async () => {
    answerStartLater();
    addFile('a');
    await expect.poll(() => requests).toEqual(['start']);

    queue.remove('1');
    expect(queue.list.getItems()).toEqual([]);

    await expect.poll(() => requests).toEqual(['start', 'discard']);
  });

  it('frees the space of an upload that cannot be tried again', async () => {
    failComplete(409, 'CHANGED_MEANWHILE');
    addFile('a');
    await waitForStatus('failed');

    await expect.poll(() => requests.at(-1)).toBe('discard');
  });

  it('starts from the beginning when core has lost the upload', async () => {
    failComplete(404, 'UPLOAD_NOT_FOUND');
    addFile('a');
    await waitForStatus('failed');

    queue.resume('1');
    await waitForStatus('done');

    expect(requests).toEqual([
      'start plan.txt in null',
      'part-1 a',
      'discard',
      'start plan.txt in null',
      'part-1 a',
      'complete',
    ]);
  });

  it('sends everything again when a broken upload could not be freed', async () => {
    failComplete(409, 'UPLOAD_INCOMPLETE');
    mockCore.use(
      http.delete(
        `${API_URL}/v1/uploads/:id`,
        () => {
          requests.push('failed discard');

          return createErrorResponse(429, 'TOO_MANY_REQUESTS');
        },
        { once: true },
      ),
    );
    addFile('a');
    await waitForStatus('failed');

    queue.resume('1');
    await waitForStatus('done');

    expect(requests).toEqual([
      'start plan.txt in null',
      'part-1 a',
      'failed discard',
      'part-1 a',
      'complete',
    ]);
  });

  it('frees the space of a start without an answer when it is canceled', async () => {
    mockCore.use(
      http.post(`${API_URL}/v1/uploads`, () => HttpResponse.error()),
    );
    addFile('a');
    await waitForStatus('failed');
    mockCore.resetHandlers();
    mockUploads(requests);

    queue.remove('1');

    await expect
      .poll(() => requests)
      .toEqual(['start plan.txt in null', 'discard']);
  });

  it('goes on when the network is back', async () => {
    mockCore.use(http.put(`${STORAGE_URL}/part-2`, () => HttpResponse.error()));
    addFile('aaaabbbb');
    await waitForStatus('failed');
    expect(getOnlyItem()?.error).toMatchObject({ code: 'NETWORK_FAILED' });

    mockCore.resetHandlers();
    mockUploads(requests);
    queue.resumeDisconnected();
    await waitForStatus('done');

    expect(
      requests.filter((request) => request === 'part-1 aaaa'),
    ).toHaveLength(1);
  });

  it('frees the space later when it is canceled without a network', async () => {
    mockCore.use(
      http.put(`${STORAGE_URL}/part-1`, () => delay('infinite')),
      http.delete(`${API_URL}/v1/uploads/:id`, () => HttpResponse.error(), {
        once: true,
      }),
    );
    addFile('a');
    await expect.poll(() => requests).toEqual(['start plan.txt in null']);
    queue.remove('1');
    await delay(100);
    expect(requests).not.toContain('discard');

    queue.resumeDisconnected();

    await expect.poll(() => requests).toContain('discard');
  });

  it('sends a part again when the connection is silent', async () => {
    mockCore.use(
      http.put(`${STORAGE_URL}/part-1`, () => delay('infinite'), {
        once: true,
      }),
    );
    addFile('a');

    await waitForStatus('done');

    expect(requests).toContain('part-1 a');
  });

  it('takes nothing after the drive is gone', async () => {
    queue.close();

    addFile('a');

    expect(queue.list.getItems()).toEqual([]);
    await delay(50);
    expect(requests).toEqual([]);
  });

  it('says when the file on the computer has changed', async () => {
    mockCore.use(http.put(`${STORAGE_URL}/part-1`, () => HttpResponse.error()));
    vi.spyOn(Blob.prototype, 'arrayBuffer').mockRejectedValue(
      new DOMException('', 'NotReadableError'),
    );
    addFile('a');

    await waitForStatus('failed');

    expect(getOnlyItem()?.error).toMatchObject({ code: 'FILE_CHANGED' });
    vi.restoreAllMocks();
  });

  it('uploads three files at once', async () => {
    mockCore.use(http.put(`${STORAGE_URL}/part-1`, () => delay('infinite')));
    for (const name of ['1', '2', '3', '4']) {
      addFile('a', name);
    }

    expect(queue.list.getItems().map(({ status }) => status)).toEqual([
      'sending',
      'sending',
      'sending',
      'waiting',
    ]);

    queue.remove('1');
    await expect.poll(() => queue.list.get('4')?.status).toBe('sending');
  });

  it('creates each folder once, with the folders above it first', async () => {
    const file = new File(['a'], 'a.txt');

    await queue.addFiles(
      {
        files: [
          { file, folderPath: ['Photos', '2025'] },
          { file, folderPath: ['Photos'] },
          { file, folderPath: ['Photos', '2025'] },
        ],
        emptyFolderPaths: [['Photos', 'Empty']],
      },
      'home',
    );
    await expect
      .poll(() => queue.list.getItems().map(({ status }) => status))
      .toEqual(['done', 'done', 'done']);

    expect(
      requests.filter((request) => request.startsWith('folder')).toSorted(),
    ).toEqual([
      'folder 2025 in Photos-id',
      'folder Empty in Photos-id',
      'folder Photos in home',
    ]);
    expect(
      requests.filter((request) => request === 'start a.txt in 2025-id'),
    ).toHaveLength(2);
    expect(requests).toContain('start a.txt in Photos-id');
  });
});
