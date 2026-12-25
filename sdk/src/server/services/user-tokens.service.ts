import type { ApiClient } from '../../api/services/api-client.service.js';
import {
  MAX_CACHED_TOKENS,
  TOKEN_MARGIN_MILLISECONDS,
} from '../constants/token.constant.js';
import type { CachedToken, TokenUser } from '../types/cached-token.type.js';

/** Gets tokens for users, and keeps those that this backend uses itself. */
export class UserTokensService {
  /** The oldest comes first. Truly private, so no log shows a token. */
  readonly #cache = new Map<string, Promise<CachedToken>>();

  constructor(private readonly api: ApiClient) {}

  /** With a name, Filegrove creates or renames the user first. */
  async create({ id, name }: TokenUser): Promise<CachedToken> {
    const startedAt = Date.now();
    const { token, expiresInSeconds } = await this.api.request(
      'post',
      '/v1/users/{userId}/tokens',
      { path: { userId: id }, body: { name }, isRepeatable: true },
    );

    return { token, expiresAt: startedAt + expiresInSeconds * 1000 };
  }

  /** Calls at the same time share one request. */
  async get(
    user: TokenUser,
    refusedToken: string | undefined,
  ): Promise<string> {
    const key = JSON.stringify([user.id, user.name]);
    const cached = this.#cache.get(key);

    if (cached) {
      const { token, expiresAt } = await cached;

      if (
        token !== refusedToken &&
        expiresAt - TOKEN_MARGIN_MILLISECONDS > Date.now()
      ) {
        return token;
      }

      // Another call has replaced it during the wait.
      if (this.#cache.get(key) !== cached) {
        return this.get(user, refusedToken);
      }
    }

    const created = this.create(user);
    this.remember(key, created);

    return (await created).token;
  }

  private remember(key: string, token: Promise<CachedToken>): void {
    // Moves it to the end.
    this.#cache.delete(key);
    this.#cache.set(key, token);
    token.catch(() => {
      // The next call asks again.
      if (this.#cache.get(key) === token) {
        this.#cache.delete(key);
      }
    });
    const [oldestKey] = this.#cache.keys();

    if (this.#cache.size > MAX_CACHED_TOKENS && oldestKey !== undefined) {
      this.#cache.delete(oldestKey);
    }
  }
}
