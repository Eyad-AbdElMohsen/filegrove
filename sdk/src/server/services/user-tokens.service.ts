import type { ApiClient } from '../../api/services/api-client.service.js';
import {
  MAX_CACHED_TOKENS,
  TOKEN_MARGIN_MILLISECONDS,
} from '../constants/token.constant.js';
import type { AppUser } from '../types/connect-options.type.js';
import type { CachedToken } from '../types/cached-token.type.js';
import { requireUserId } from '../utilities/require-user-id.utility.js';

/** Gets tokens for users, and keeps those that this backend uses itself. */
export class UserTokensService {
  /** The oldest comes first. */
  private readonly cache = new Map<string, CachedToken>();

  constructor(private readonly api: ApiClient) {}

  /** With a name, Filegrove creates or renames the user first. */
  async create({ id, name }: Partial<AppUser>): Promise<CachedToken> {
    const startedAt = Date.now();
    const { token, expiresInSeconds } = await this.api.request(
      'post',
      '/v1/users/{userId}/tokens',
      {
        path: { userId: requireUserId(id) },
        body: { name },
        isRepeatable: true,
      },
    );

    return { token, expiresAt: startedAt + expiresInSeconds * 1000 };
  }

  async get(
    user: Partial<AppUser>,
    refusedToken: string | undefined,
  ): Promise<string> {
    const key = JSON.stringify([user.id, user.name]);
    const cached = this.cache.get(key);

    if (
      cached &&
      cached.token !== refusedToken &&
      cached.expiresAt - TOKEN_MARGIN_MILLISECONDS > Date.now()
    ) {
      return cached.token;
    }

    const created = await this.create(user);
    this.remember(key, created);

    return created.token;
  }

  private remember(key: string, token: CachedToken): void {
    // Moves it to the end.
    this.cache.delete(key);
    this.cache.set(key, token);
    const [oldestKey] = this.cache.keys();

    if (this.cache.size > MAX_CACHED_TOKENS && oldestKey !== undefined) {
      this.cache.delete(oldestKey);
    }
  }
}
