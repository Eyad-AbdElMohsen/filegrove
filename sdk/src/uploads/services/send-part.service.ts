import { FilegroveError } from '../../api/errors/filegrove.error.js';
import { fetchFully } from '../../api/services/fetch-fully.service.js';
import {
  MAX_SILENCE_MILLISECONDS,
  PART_TIMEOUT_MILLISECONDS,
} from '../constants/upload.constant.js';

/**
 * Sends bytes straight to the storage. The URL is the permission, so no token
 * goes along.
 */
export function sendPart(
  url: string,
  part: Blob,
  signal: AbortSignal,
  onProgress: (sentBytes: number) => void,
): Promise<void> {
  return typeof XMLHttpRequest === 'undefined'
    ? sendWithFetch(url, part, signal)
    : sendWithProgress(url, part, signal, onProgress);
}

async function sendWithFetch(
  url: string,
  part: Blob,
  signal: AbortSignal,
): Promise<void> {
  const { ok, status } = await fetchFully(
    url,
    { method: 'PUT', body: part, redirect: 'error' },
    signal,
    PART_TIMEOUT_MILLISECONDS,
  );

  if (!ok) {
    throw new FilegroveError('STORAGE_FAILED', { status });
  }
}

/** Only `XMLHttpRequest`, which browsers have, tells how much is sent. */
function sendWithProgress(
  url: string,
  part: Blob,
  signal: AbortSignal,
  onProgress: (sentBytes: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();

    const request = new XMLHttpRequest();
    const stop = (): void => {
      reject(signal.reason as Error);
      request.abort();
    };
    const giveUp = (): void => {
      reject(
        new FilegroveError('NETWORK_FAILED', {
          message: 'The storage did not answer. Check its CORS rules',
        }),
      );
      request.abort();
    };
    let timer = setTimeout(giveUp, MAX_SILENCE_MILLISECONDS);

    request.upload.addEventListener('progress', ({ loaded }) => {
      clearTimeout(timer);
      timer = setTimeout(giveUp, MAX_SILENCE_MILLISECONDS);
      onProgress(loaded);
    });
    request.addEventListener('load', () => {
      if (request.status >= 200 && request.status < 300) {
        resolve();
      } else {
        reject(
          new FilegroveError('STORAGE_FAILED', { status: request.status }),
        );
      }
    });
    request.addEventListener('error', giveUp);
    // Comes after every end, also after `abort`.
    request.addEventListener('loadend', () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', stop);
    });
    signal.addEventListener('abort', stop, { once: true });

    request.open('PUT', url);
    request.send(part);
  });
}
