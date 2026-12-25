import { FilegroveError } from '@filegrove/sdk';
import createClient from 'openapi-fetch';
import type { paths } from '../generated/filegrove-api.type.js';
import type { ApiClient } from '../types/api-client.type.js';
import { readApiError } from '../utilities/read-api-error.utility.js';

/**
 * Sends requests without an account, for the page of a link. They throw a
 * `FilegroveError` when they fail. Signed-in users have the client of the SDK.
 */
export function createApiClient(apiUrl: string): ApiClient {
  return createClient<paths>({
    baseUrl: apiUrl,
    // Answers can have signed URLs, which must not reach the disk.
    cache: 'no-store',
    fetch: send,
  });
}

async function send(request: Request): Promise<Response> {
  const response = await fetchFully(request).catch((error: unknown) => {
    request.signal.throwIfAborted();

    throw new FilegroveError('NETWORK_FAILED', { cause: error });
  });

  if (!response.ok) {
    throw await readApiError(response);
  }

  return response;
}

/** Answers are small. Reading them here finds a connection lost halfway. */
async function fetchFully(request: Request): Promise<Response> {
  const response = await fetch(request);
  const body = await response.arrayBuffer();

  // A response such as 204 may not have a body, not even an empty one.
  return new Response(body.byteLength > 0 ? body : null, response);
}
