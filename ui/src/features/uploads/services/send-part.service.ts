import { FilegroveApiError } from '../../../api/errors/filegrove-api.error.js';
import { MAX_SILENCE_MILLISECONDS } from '../constants/upload.constant.js';

/**
 * Sends bytes straight to the storage. Only `XMLHttpRequest` can tell how much
 * is sent so far. The URL is the permission, so no token goes along.
 */
export function sendPart(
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
      reject(new FilegroveApiError('NETWORK_FAILED'));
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
        reject(new FilegroveApiError('STORAGE_FAILED', request.status));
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
