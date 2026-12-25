import { ApiClient } from '../../api/services/api-client.service.js';
import type { CallOptions } from '../../api/types/page.type.js';
import type { DriveClientOptions } from '../types/drive-client-options.type.js';
import type { DriveContext } from '../types/drive-context.type.js';
import type { DriveSession, FoundUser } from '../types/drive-session.type.js';
import { getApiPath } from '../utilities/get-api-path.utility.js';
import { FilesService } from './files.service.js';
import { FoldersService } from './folders.service.js';
import { InvitationsService } from './invitations.service.js';
import { LinksService } from './links.service.js';
import { NodesService } from './nodes.service.js';
import { SessionRoute } from './session-route.service.js';
import { SessionService } from './session.service.js';
import { StorageService } from './storage.service.js';
import { UploadsService } from './uploads.service.js';

/** The drive of one user. */
export class DriveClient {
  readonly folders: FoldersService;

  readonly nodes: NodesService;

  readonly files: FilesService;

  readonly uploads: UploadsService;

  readonly links: LinksService;

  readonly invitations: InvitationsService;

  readonly storage: StorageService;

  private readonly route: SessionRoute;

  private readonly session: SessionService;

  private readonly api: ApiClient;

  constructor(options: DriveClientOptions = {}) {
    this.route = new SessionRoute(options);
    this.session = new SessionService(
      options.getSession ?? (({ signal }) => this.route.loadSession(signal)),
      options.onClose,
    );
    this.api = new ApiClient(this.session);

    const context: DriveContext = {
      api: this.api,
      // On its own, so an error in the app does not look like a failed change.
      reportChange: (change) => {
        queueMicrotask(() => options.onChange?.(change));
      },
      getSession: () => this.session.get(),
      signal: this.session.signal,
    };
    this.folders = new FoldersService(context);
    this.nodes = new NodesService(context);
    this.files = new FilesService(context, this.nodes);
    this.uploads = new UploadsService(context);
    this.links = new LinksService(context);
    this.invitations = new InvitationsService(context);
    this.storage = new StorageService(context);
  }

  /** Who is signed in. `refresh` asks your backend again. */
  async getSession({ refresh = false } = {}): Promise<DriveSession> {
    const session = refresh ? this.session.refresh() : this.session.get();

    // A copy, because the client goes on with its own.
    return { ...(await session) };
  }

  /** Finds people to share with, through `searchUsers` in your backend. */
  async searchUsers(
    query: string,
    { signal }: CallOptions = {},
  ): Promise<FoundUser[]> {
    const { canSearchUsers } = await this.session.get();

    if (!canSearchUsers) {
      return [];
    }

    const { userId, users } = await this.route.searchUsers(
      query,
      signal
        ? AbortSignal.any([signal, this.session.signal])
        : this.session.signal,
    );
    // The app may have another user by now, who can find other people.
    this.session.requireSameUser(userId);

    return users;
  }

  /**
   * Calls a route that this client has no method for, such as
   * `fetch('/v1/me')`, with the token of the user. Fails with a
   * `FilegroveError` when Filegrove refuses it.
   */
  async fetch(input: Request | string, init?: RequestInit): Promise<Response> {
    const { apiUrl } = await this.session.get();
    const request =
      typeof input === 'string'
        ? new Request(input.startsWith('/') ? `${apiUrl}${input}` : input, init)
        : new Request(input, init);
    const body = await request.arrayBuffer();

    return this.api.send(
      getApiPath(request.url, apiUrl),
      {
        method: request.method,
        headers: request.headers,
        ...(body.byteLength > 0 && { body }),
      },
      { signal: request.signal },
    );
  }

  /**
   * Stops everything that still runs and forgets the token. Call it when the
   * user signs out. A closed client cannot be used again.
   */
  close(): void {
    this.session.close(new DOMException('The client is closed', 'AbortError'));
  }
}
