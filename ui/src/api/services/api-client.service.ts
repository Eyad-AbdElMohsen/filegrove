import createClient from 'openapi-fetch';
import { FilegroveApiError } from '../errors/filegrove-api.error.js';
import type { paths } from '../generated/filegrove-api.type.js';
import type { ApiClient } from '../types/api-client.type.js';
import { readApiError } from '../utilities/read-api-error.utility.js';
import { UserTokenService } from './user-token.service.js';

/**
 * Sends requests as the user, or as nobody without `getToken`. They throw a
 * `FilegroveApiError` when they fail.
 */
export function createApiClient(
  apiUrl: string,
  getToken?: () => Promise<string>,
): ApiClient {
  const userTokenService = getToken && new UserTokenService(getToken);

  return createClient<paths>({
    baseUrl: apiUrl,
    // Answers can have signed URLs, which must not reach the disk.
    cache: 'no-store',
    fetch: (request) =>
      userTokenService ? sendAsUser(request, userTokenService) : send(request),
  });
}

/** An expired token is replaced, and the request is sent once more. */
async function sendAsUser(
  request: Request,
  userTokenService: UserTokenService,
): Promise<Response> {
  const token = await userTokenService.get();

  try {
    return await send(request, token);
  } catch (error) {
    if (
      !(error instanceof FilegroveApiError) ||
      error.code !== 'INVALID_USER_TOKEN'
    ) {
      throw error;
    }
  }

  return send(request, await userTokenService.replace(token));
}

async function send(request: Request, token?: string): Promise<Response> {
  // A request can be sent only once, so each attempt uses a copy.
  const attempt = request.clone();

  if (token !== undefined) {
    attempt.headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetchFully(attempt).catch((error: unknown) => {
    request.signal.throwIfAborted();

    throw new FilegroveApiError('NETWORK_FAILED', null, [], { cause: error });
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
