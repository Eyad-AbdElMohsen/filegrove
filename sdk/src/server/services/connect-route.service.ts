import { FilegroveError } from '../../api/errors/filegrove.error.js';
import type { FailureCode } from '../../api/types/failure-code.type.js';
import { toUserId } from '../../api/utilities/to-user-id.utility.js';
import { MAX_FOUND_USERS } from '../constants/connect.constant.js';
import type {
  AppUser,
  ConnectAnswer,
  ConnectOptions,
  ConnectRequest,
} from '../types/connect-options.type.js';
import { logFailure } from './log-failure.service.js';
import type { UserTokensService } from './user-tokens.service.js';
import type { UsersService } from './users.service.js';

/** The route that browsers ask for a session and for people. */
export class ConnectRoute<Request, User extends AppUser> {
  constructor(
    private readonly getPublicUrl: () => string,
    private readonly tokens: UserTokensService,
    private readonly users: UsersService,
    private readonly options: ConnectOptions<Request, User>,
  ) {}

  /** Throws only what `getUser` and `searchUsers` throw. */
  async answer(
    { method, url, hasRequiredHeader }: ConnectRequest,
    request: Request,
  ): Promise<ConnectAnswer> {
    const { pathname, searchParams } = new URL(url, 'http://localhost');
    const isUsersPath = /\/users\/?$/.test(pathname);
    const isSearch = method === 'GET' && isUsersPath;

    if (!isSearch && (method !== 'POST' || isUsersPath)) {
      return refuse(404, 'NOT_FOUND');
    }

    if (!hasRequiredHeader) {
      return refuse(403, 'HEADER_MISSING');
    }

    const user = await this.options.getUser(request);

    if (!user) {
      return refuse(401, 'NOT_SIGNED_IN');
    }

    return isSearch
      ? this.search(searchParams.get('query') ?? '', user, request)
      : this.createSession(user);
  }

  private createSession({ id, name }: AppUser): Promise<ConnectAnswer> {
    const userId = toUserId(id);

    return answerFailures(async () => {
      const { token } = await this.tokens.create({ id: userId, name });

      return {
        apiUrl: this.getPublicUrl(),
        userId,
        token,
        canSearchUsers: this.options.searchUsers !== undefined,
      };
    });
  }

  private async search(
    query: string,
    user: User,
    request: Request,
  ): Promise<ConnectAnswer> {
    if (!this.options.searchUsers) {
      return refuse(404, 'NOT_FOUND');
    }

    const userId = toUserId(user.id);
    const foundUsers = await this.options.searchUsers(query, user, request);
    const users = foundUsers
      .slice(0, MAX_FOUND_USERS)
      .map(({ id, name, details }) => ({ id: toUserId(id), name, details }));

    return answerFailures(async () => {
      // Nobody can share with a user whom Filegrove does not know.
      await this.users.save(users);

      return { userId, users };
    });
  }
}

/** The browser learns the code only. The rest is for the log of the backend. */
async function answerFailures(
  work: () => Promise<object>,
): Promise<ConnectAnswer> {
  try {
    return { status: 200, body: await work() };
  } catch (error) {
    if (!(error instanceof FilegroveError)) {
      throw error;
    }

    if (error.code === 'USER_SUSPENDED') {
      return refuse(403, error.code);
    }

    logFailure(error);

    return refuse(502, 'TOKEN_FAILED');
  }
}

function refuse(status: number, code: FailureCode): ConnectAnswer {
  return { status, body: { error: { code } } };
}
