import { REQUEST_TIMEOUT_MILLISECONDS } from '../constants/request.constant.js';
import { FilegroveError } from '../errors/filegrove.error.js';
import type { paths } from '../generated/filegrove-api.type.js';
import type { ApiAccess, ApiConnection } from '../types/api-access.type.js';
import type {
  ApiAnswer,
  ApiRequest,
  MethodOf,
  Operation,
  SendOptions,
} from '../types/api-request.type.js';
import { buildPath } from '../utilities/build-path.utility.js';
import { hasCode } from '../utilities/has-code.utility.js';
import { readError } from '../utilities/read-error.utility.js';
import { fetchFully } from './fetch-fully.service.js';
import { untilAborted } from './until-aborted.service.js';
import { retry } from './retry.service.js';

/** Sends requests to core. Its types come from the API description of core. */
export class ApiClient {
  constructor(private readonly access: ApiAccess) {}

  async request<Path extends keyof paths, Method extends MethodOf<Path>>(
    method: Method,
    path: Path,
    request: ApiRequest<Operation<Path, Method>>,
  ): Promise<ApiAnswer<Operation<Path, Method>>> {
    const { body, isRepeatable = method === 'get' } = request;
    const signal = this.combineSignals(request.signal);
    const send = (): Promise<Response> =>
      this.send(
        buildPath(path, request.path, request.query),
        {
          method: method.toUpperCase(),
          ...(body !== undefined && {
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          }),
        },
        { signal, timeoutMilliseconds: request.timeoutMilliseconds },
      );

    const response = await (isRepeatable ? retry(send, signal) : send());

    return (await readJson(response)) as ApiAnswer<Operation<Path, Method>>;
  }

  /** Resolves only with a success. A refused connection is replaced once. */
  async send(
    path: string,
    init: RequestInit,
    options: SendOptions = {},
  ): Promise<Response> {
    const signal = this.combineSignals(options.signal);
    const connection = await untilAborted(() => this.access.connect(), signal);

    try {
      return await this.sendOver(connection, path, init, options);
    } catch (error) {
      const replacement =
        hasCode(error, 'INVALID_USER_TOKEN') &&
        this.access.reconnect?.(connection);

      if (!replacement) {
        throw error;
      }

      return this.sendOver(
        await untilAborted(() => replacement, signal),
        path,
        init,
        options,
      );
    }
  }

  private async sendOver(
    { apiUrl, headers }: ApiConnection,
    path: string,
    init: RequestInit,
    { signal, timeoutMilliseconds = REQUEST_TIMEOUT_MILLISECONDS }: SendOptions,
  ): Promise<Response> {
    const allHeaders = new Headers(init.headers);

    for (const [name, value] of Object.entries(headers)) {
      allHeaders.set(name, value);
    }

    const response = await fetchFully(
      `${apiUrl}${path}`,
      // Core never redirects, and the token must not follow.
      { ...init, headers: allHeaders, credentials: 'omit', redirect: 'error' },
      this.combineSignals(signal),
      timeoutMilliseconds,
    );

    if (!response.ok) {
      throw (
        (await readError(response)) ??
        new FilegroveError('UNKNOWN', { status: response.status })
      );
    }

    return response;
  }

  private combineSignals(signal?: AbortSignal): AbortSignal {
    return signal
      ? AbortSignal.any([signal, this.access.signal])
      : this.access.signal;
  }
}

async function readJson(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return undefined;
  }

  try {
    return await response.json();
  } catch (error) {
    throw new FilegroveError('UNKNOWN', {
      status: response.status,
      message: 'The answer is not from Filegrove. Check its address',
      cause: error,
    });
  }
}
