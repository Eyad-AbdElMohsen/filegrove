import { REQUEST_TIMEOUT_MILLISECONDS } from '../../api/constants/request.constant.js';
import { FilegroveError } from '../../api/errors/filegrove.error.js';
import { fetchFully } from '../../api/services/fetch-fully.service.js';
import { retry } from '../../api/services/retry.service.js';
import { readError } from '../../api/utilities/read-error.utility.js';
import type { DriveClientOptions } from '../types/drive-client-options.type.js';
import type { DriveSession, FoundUser } from '../types/drive-session.type.js';
import { isDriveSession } from '../utilities/is-drive-session.utility.js';
import { isUserList } from '../utilities/is-user-list.utility.js';

const DEFAULT_ENDPOINT = '/api/filegrove';

/** Calls the route that `nodeHandler` or `handler` adds to your backend. */
export class SessionRoute {
  private readonly endpoint: string;

  constructor(private readonly options: DriveClientOptions) {
    this.endpoint = (options.endpoint ?? DEFAULT_ENDPOINT).replace(/\/+$/, '');
  }

  async loadSession(signal: AbortSignal): Promise<DriveSession> {
    const answer = await retry(
      () => this.send('POST', this.endpoint, signal),
      signal,
    );

    if (!isDriveSession(answer)) {
      throw this.createNoRouteError();
    }

    return answer;
  }

  async searchUsers(query: string, signal: AbortSignal): Promise<FoundUser[]> {
    const address = `${this.endpoint}/users?${new URLSearchParams({ query })}`;
    const answer = await retry(() => this.send('GET', address, signal), signal);

    if (!isUserList(answer)) {
      throw this.createNoRouteError();
    }

    return answer.users;
  }

  private async send(
    method: string,
    address: string,
    signal: AbortSignal,
  ): Promise<unknown> {
    const headers = await this.options.headers?.();
    const response = await fetchFully(
      address,
      {
        method,
        headers: { ...headers, 'X-Filegrove': '1' },
        credentials: this.options.credentials ?? 'same-origin',
        redirect: 'manual',
      },
      signal,
      REQUEST_TIMEOUT_MILLISECONDS,
    );

    if (response.ok) {
      return response.json().catch(() => null);
    }

    throw (await readError(response)) ?? this.createError(response);
  }

  /** The answer came from another part of the app, or from a proxy. */
  private createError({ status, type }: Response): FilegroveError {
    // Apps often send those who are not signed in to a sign-in page.
    if (status === 401 || type === 'opaqueredirect') {
      return new FilegroveError('NOT_SIGNED_IN', { status: 401 });
    }

    if (status === 404 || status === 405) {
      return this.createNoRouteError(status);
    }

    return new FilegroveError('TOKEN_FAILED', {
      status,
      message: `${this.endpoint} answered ${status}. See the log of your backend`,
    });
  }

  private createNoRouteError(status: number | null = null): FilegroveError {
    return new FilegroveError('ROUTE_NOT_FOUND', {
      status,
      message:
        `No Filegrove route at ${this.endpoint}. Add it to your backend. ` +
        'If your backend has another port, let your dev server pass /api on to it',
    });
  }
}
