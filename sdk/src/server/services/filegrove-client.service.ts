import type { IncomingMessage, ServerResponse } from 'node:http';
import { ApiClient } from '../../api/services/api-client.service.js';
import { iteratePages } from '../../api/services/iterate-pages.service.js';
import type { UserId } from '../../api/types/user-id.type.js';
import type { AuditEvent } from '../../api/types/model.type.js';
import { DriveClient } from '../../drive/services/drive-client.service.js';
import { REQUIRED_HEADER } from '../constants/connect.constant.js';
import type {
  FilegroveClientOptions,
  ServerConfig,
} from '../types/client-options.type.js';
import type {
  AppUser,
  ConnectAnswer,
  ConnectOptions,
  NodeHandler,
  WebHandler,
} from '../types/connect-options.type.js';
import { readConfig } from '../utilities/read-config.utility.js';
import { toUserId } from '../../api/utilities/to-user-id.utility.js';
import { AuditRetentionService } from './audit-retention.service.js';
import { ConnectRoute } from './connect-route.service.js';
import { logFailure } from './log-failure.service.js';
import { UserTokensService } from './user-tokens.service.js';
import { UsersService } from './users.service.js';

/** Filegrove for your backend. Create one, and use it everywhere. */
export class FilegroveClient {
  readonly users: UsersService;

  readonly auditRetention: AuditRetentionService;

  /** Truly private, so nobody logs the key by accident. */
  readonly #options: FilegroveClientOptions;

  #config: ServerConfig | null = null;

  private readonly api: ApiClient;

  private readonly tokens: UserTokensService;

  constructor(options: FilegroveClientOptions = {}) {
    this.#options = options;
    this.api = new ApiClient({
      signal: new AbortController().signal,
      connect: () => {
        const { url, apiKey } = this.getConfig();

        return Promise.resolve({
          apiUrl: url,
          headers: { 'X-API-Key': apiKey },
        });
      },
    });
    this.users = new UsersService(this.api);
    this.auditRetention = new AuditRetentionService(this.api);
    this.tokens = new UserTokensService(this.api);
  }

  /** The route for your frontend, for Express, NestJS and plain Node.js. */
  nodeHandler<Request extends IncomingMessage, User extends AppUser>(
    options: ConnectOptions<Request, User>,
  ): NodeHandler<Request> {
    const route = this.createRoute(options);
    // A missing setting stops the app when it starts, not its first user.
    this.getConfig();

    return (request, response, next) => {
      route
        .answer(
          {
            method: request.method,
            url: request.url ?? '/',
            hasRequiredHeader: request.headers[REQUIRED_HEADER] !== undefined,
          },
          request,
        )
        .then((answer) => {
          send(response, answer);
        })
        .catch((error: unknown) => {
          if (next) {
            next(error);
          } else {
            logFailure(error);
            send(response, {
              status: 500,
              body: { error: { code: 'TOKEN_FAILED' } },
            });
          }
        });
    };
  }

  /** The same for frameworks with a web `Request`, such as Next.js and Hono. */
  handler<WebRequest extends Request, User extends AppUser>(
    options: ConnectOptions<WebRequest, User>,
  ): WebHandler<WebRequest> {
    const route = this.createRoute(options);

    return async (request) => {
      const { status, body } = await route.answer(
        {
          method: request.method,
          url: request.url,
          hasRequiredHeader: request.headers.has(REQUIRED_HEADER),
        },
        request,
      );

      return Response.json(body, {
        status,
        headers: { 'Cache-Control': 'no-store' },
      });
    };
  }

  /**
   * The drive of one user, with exactly the rights of this user. Pass the name
   * too, and Filegrove creates the user when they are new. Calling it often is
   * cheap, because the token is kept.
   */
  asUser(user: AppUser | UserId): DriveClient {
    const { id, name } =
      typeof user === 'object' ? user : { id: user, name: undefined };
    const userId = toUserId(id);

    return new DriveClient({
      getSession: async ({ refusedToken }) => ({
        apiUrl: this.getConfig().url,
        userId,
        token: await this.tokens.get({ id: userId, name }, refusedToken),
        canSearchUsers: false,
      }),
    });
  }

  /** Who did what, the newest first. With `nodeId`, only for that node. */
  iterateAuditEvents({ nodeId }: { nodeId?: string } = {}): AsyncGenerator<
    AuditEvent,
    void,
    undefined
  > {
    return iteratePages((cursor) =>
      this.api.request('get', '/v1/audit-events', {
        query: { nodeId, cursor },
      }),
    );
  }

  /**
   * Waits for the first use, because builds of frameworks such as Next.js load
   * this without the settings.
   */
  private getConfig(): ServerConfig {
    this.#config ??= readConfig(this.#options);

    return this.#config;
  }

  private createRoute<Request, User extends AppUser>(
    options: ConnectOptions<Request, User>,
  ): ConnectRoute<Request, User> {
    return new ConnectRoute(
      () => this.getConfig().publicUrl,
      this.tokens,
      this.users,
      options,
    );
  }
}

function send(response: ServerResponse, { status, body }: ConnectAnswer): void {
  response.writeHead(status, {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(body));
}
