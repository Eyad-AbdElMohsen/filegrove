import { DriveClient, FilegroveError } from '@filegrove/sdk';
import type { Node } from '@filegrove/sdk';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeUpload } from '../../../../test/mocks/fake-upload.js';
import type { UploadItem } from '../types/upload-item.type.js';
import { UploadQueueService } from './upload-queue.service.js';

const onDiscard = vi.fn();
const onFailure = vi.fn();
let uploads: FakeUpload[] = [];
let queue: UploadQueueService;

function addFile(content = 'aaaa', name = 'plan.txt'): void {
  void queue.addFiles(
    {
      files: [{ file: new File([content], name), folderPath: [] }],
      emptyFolderPaths: [],
    },
    null,
  );
}

/** Waits until the upload with this index has started, and returns it. */
async function getUpload(index = 0): Promise<FakeUpload> {
  return vi.waitFor(() => {
    const upload = uploads[index];

    if (!upload?.runCount) {
      throw new Error('The upload has not started');
    }

    return upload;
  });
}

function getItem(id = '1'): UploadItem | undefined {
  return queue.list.get(id);
}

async function waitForStatus(status: UploadItem['status']): Promise<void> {
  await expect.poll(() => getItem()?.status).toBe(status);
}

beforeEach(() => {
  const drive = new DriveClient();
  uploads = [];
  vi.spyOn(drive.files, 'createUpload').mockImplementation(
    (content, { parentId = null } = {}) => {
      const { name, size } = content as File;
      const upload = new FakeUpload(name, parentId, size);
      uploads.push(upload);

      return upload as unknown as ReturnType<typeof drive.files.createUpload>;
    },
  );
  vi.spyOn(drive.folders, 'create').mockImplementation(({ name, parentId }) =>
    Promise.resolve({ id: `${String(parentId)}/${name}` } as Node),
  );
  onDiscard.mockReset();
  onFailure.mockReset();
  queue = new UploadQueueService(drive, onDiscard, onFailure);
  queue.open();
});

describe('UploadQueueService', () => {
  it('shows how far an upload is', async () => {
    addFile();
    const upload = await getUpload();

    upload.send(3);
    expect(getItem()).toMatchObject({ sentBytes: 3, status: 'sending' });
    upload.send(4);
    expect(getItem()).toMatchObject({ sentBytes: 4, status: 'finishing' });
    upload.complete();
    await waitForStatus('done');

    expect(upload.cancel).not.toHaveBeenCalled();
    expect(onDiscard).not.toHaveBeenCalled();
  });

  it('goes on with the same upload when it was paused', async () => {
    addFile();
    const upload = await getUpload();
    upload.send(2);

    queue.pause('1');
    expect(getItem()).toMatchObject({ sentBytes: 2, status: 'paused' });
    // Parts that end late do not start it again.
    upload.send(3);
    expect(getItem()?.status).toBe('paused');
    queue.resume('1');
    await expect.poll(() => upload.runCount).toBe(2);
    upload.complete();
    await waitForStatus('done');

    expect(uploads).toHaveLength(1);
    expect(onFailure).not.toHaveBeenCalled();
  });

  it('frees the space of an upload that is canceled', async () => {
    addFile();
    const upload = await getUpload();

    queue.remove('1');
    expect(queue.list.getItems()).toEqual([]);

    await expect.poll(() => onDiscard).toHaveBeenCalledOnce();
    expect(upload.cancel).toHaveBeenCalledOnce();
  });

  it('frees the space of an upload that cannot be tried again', async () => {
    addFile();
    const upload = await getUpload();
    const error = new FilegroveError('CHANGED_MEANWHILE');

    upload.fail(error);
    await waitForStatus('failed');

    expect(getItem()?.error).toBe(error);
    expect(onFailure).toHaveBeenCalledExactlyOnceWith(error);
    await expect.poll(() => upload.cancel).toHaveBeenCalledOnce();
  });

  it('goes on when the network is back', async () => {
    addFile();
    const upload = await getUpload();
    upload.fail(new FilegroveError('NETWORK_FAILED'));
    await waitForStatus('failed');

    queue.resumeDisconnected();
    await expect.poll(() => upload.runCount).toBe(2);
    upload.complete();

    await waitForStatus('done');
  });

  it('frees the space later when it is canceled without a network', async () => {
    addFile();
    const upload = await getUpload();
    upload.cancel.mockRejectedValueOnce(new FilegroveError('NETWORK_FAILED'));

    queue.remove('1');
    await expect.poll(() => upload.cancel).toHaveBeenCalledOnce();
    expect(onDiscard).not.toHaveBeenCalled();
    queue.resumeDisconnected();

    await expect.poll(() => onDiscard).toHaveBeenCalledOnce();
  });

  it('closes only after the space of every upload is free', async () => {
    addFile();
    const upload = await getUpload();
    let finishCancel = (): void => undefined;
    const onClosed = vi.fn();
    upload.cancel.mockReturnValue(
      new Promise((resolve) => {
        finishCancel = resolve;
      }),
    );

    const closing = queue.close().then(onClosed);
    await expect.poll(() => upload.cancel).toHaveBeenCalledOnce();
    expect(onClosed).not.toHaveBeenCalled();
    finishCancel();
    await closing;

    expect(onClosed).toHaveBeenCalledOnce();
  });

  it('takes nothing after the drive is gone', async () => {
    await queue.close();

    addFile();

    expect(queue.list.getItems()).toEqual([]);
    expect(uploads).toEqual([]);
  });

  it('uploads three files at once', async () => {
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
    await expect.poll(() => getItem('4')?.status).toBe('sending');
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
    await getUpload(2);

    expect(uploads.map(({ parentId }) => parentId).toSorted()).toEqual([
      'home/Photos',
      'home/Photos/2025',
      'home/Photos/2025',
    ]);
  });
});
