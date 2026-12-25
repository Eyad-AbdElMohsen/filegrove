import { FilegroveError } from '../../api/errors/filegrove.error.js';
import type {
  ApiAccess,
  ApiConnection,
} from '../../api/types/api-access.type.js';
import type {
  DriveSession,
  SessionLoader,
} from '../types/drive-session.type.js';

/** Keeps one session for all requests, in memory only. */
export class SessionService implements ApiAccess {
  private readonly closing = new AbortController();

  private session: Promise<DriveSession> | null = null;

  /** The first user. Nobody else may use this client. */
  private userId: string | null = null;

  constructor(
    private readonly loadSession: SessionLoader,
    private readonly onUserChanged?: (error: FilegroveError) => void,
  ) {}

  get signal(): AbortSignal {
    return this.closing.signal;
  }

  async connect(): Promise<ApiConnection> {
    return toConnection(await this.get());
  }

  /** Many requests can fail together. The first one gets a session for all. */
  async reconnect({ headers }: ApiConnection): Promise<ApiConnection> {
    const current = this.get();
    const session = await current;
    const { Authorization } = toConnection(session).headers;

    // The check after the wait keeps a second caller from loading again.
    if (this.session === current && headers.Authorization === Authorization) {
      this.session = this.load(session.token);
    }

    return this.connect();
  }

  get(): Promise<DriveSession> {
    this.signal.throwIfAborted();
    this.session ??= this.load();

    return this.session;
  }

  refresh(): Promise<DriveSession> {
    this.signal.throwIfAborted();
    this.session = this.load();

    return this.session;
  }

  /** Stops everything and forgets the token. */
  close(reason: Error): void {
    this.session = null;
    this.closing.abort(reason);
  }

  /** Closes the client when your backend now answers for someone else. */
  requireSameUser(userId: string): void {
    this.userId ??= userId;

    if (userId !== this.userId) {
      const error = new FilegroveError('USER_CHANGED', {
        message: 'Someone else signed in. Create a new client for them',
      });
      this.close(error);
      this.onUserChanged?.(error);

      throw error;
    }
  }

  private load(refusedToken?: string): Promise<DriveSession> {
    const session = this.loadChecked(refusedToken);

    session.catch(() => {
      // The next request asks again.
      if (this.session === session) {
        this.session = null;
      }
    });

    return session;
  }

  private async loadChecked(refusedToken?: string): Promise<DriveSession> {
    const session = await this.loadSession({
      refusedToken,
      signal: this.signal,
    });
    this.signal.throwIfAborted();
    this.requireSameUser(session.userId);

    return { ...session, apiUrl: session.apiUrl.replace(/\/+$/, '') };
  }
}

function toConnection({ apiUrl, token }: DriveSession): ApiConnection {
  return { apiUrl, headers: { Authorization: `Bearer ${token}` } };
}
