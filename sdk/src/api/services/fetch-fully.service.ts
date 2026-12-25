import { FilegroveError } from '../errors/filegrove.error.js';

/**
 * Sends a request and reads the whole answer, which is small. This finds a
 * connection that is lost halfway.
 */
export async function fetchFully(
  url: string,
  init: RequestInit,
  signal: AbortSignal,
  timeoutMilliseconds: number,
): Promise<Response> {
  const timeout = AbortSignal.timeout(timeoutMilliseconds);

  try {
    const response = await fetch(url, {
      ...init,
      // Answers can have signed URLs and tokens, which must not reach the disk.
      cache: 'no-store',
      signal: AbortSignal.any([signal, timeout]),
    });

    if (response.type === 'opaqueredirect') {
      return response;
    }

    const body = await response.arrayBuffer();

    // A response such as 204 may not have a body, not even an empty one.
    return new Response(body.byteLength > 0 ? body : null, response);
  } catch (error) {
    signal.throwIfAborted();

    throw new FilegroveError(timeout.aborted ? 'TIMEOUT' : 'NETWORK_FAILED', {
      message: `No answer from ${new URL(url, 'http://localhost').host}`,
      cause: error,
    });
  }
}
