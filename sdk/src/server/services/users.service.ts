import {
  LONG_REQUEST_TIMEOUT_MILLISECONDS,
  MAX_ITEMS_PER_REQUEST,
} from '../../api/constants/request.constant.js';
import type { ApiClient } from '../../api/services/api-client.service.js';
import type {
  User,
  UserChanges,
  UserDetails,
} from '../../api/types/model.type.js';
import { hasCode } from '../../api/utilities/has-code.utility.js';
import { splitIntoChunks } from '../../api/utilities/split-into-chunks.utility.js';
import type { UserId } from '../../api/types/user-id.type.js';
import type { UserInput } from '../types/user-input.type.js';
import type { OffboardOptions } from '../types/offboard-options.type.js';
import { toUserId } from '../../api/utilities/to-user-id.utility.js';

/** Your users at Filegrove. Every id is the one from your app. */
export class UsersService {
  constructor(private readonly api: ApiClient) {}

  /**
   * Creates or updates one user, or a list of any length. Without
   * `storageLimitBytes`, a new user gets the default and others keep theirs.
   */
  save(user: UserInput): Promise<User>;

  save(users: UserInput[]): Promise<User[]>;

  async save(input: UserInput | UserInput[]): Promise<User | User[]> {
    if (Array.isArray(input)) {
      return this.saveAll(input);
    }

    return this.api.request('put', '/v1/users/{userId}', {
      path: { userId: toUserId(input.id) },
      body: pickKnownFields(input),
      isRepeatable: true,
    });
  }

  /** Changes only what you pass. The user must exist. */
  update(id: UserId, changes: UserChanges): Promise<User> {
    return this.api.request('patch', '/v1/users/{userId}', {
      path: { userId: toUserId(id) },
      body: pickKnownFields(changes),
    });
  }

  /** The user and how much storage they use. */
  get(id: UserId): Promise<UserDetails> {
    return this.api.request('get', '/v1/users/{userId}', {
      path: { userId: toUserId(id) },
    });
  }

  /** Keeps the order, and leaves out ids that Filegrove does not know. */
  async getMany(ids: UserId[]): Promise<UserDetails[]> {
    const lists = await Promise.all(
      splitIntoChunks(
        [...new Set(ids.map(toUserId))],
        MAX_ITEMS_PER_REQUEST,
      ).map((userIds) =>
        this.api.request('post', '/v1/users/lookup', {
          body: { userIds },
          isRepeatable: true,
        }),
      ),
    );

    return lists.flatMap(({ items }) => items);
  }

  /** Blocks the user at once. Their files stay. */
  suspend(id: UserId): Promise<User> {
    return this.api.request('post', '/v1/users/{userId}/suspend', {
      path: { userId: toUserId(id) },
      isRepeatable: true,
    });
  }

  activate(id: UserId): Promise<User> {
    return this.api.request('post', '/v1/users/{userId}/activate', {
      path: { userId: toUserId(id) },
    });
  }

  /**
   * Blocks someone who leaves, and gives everything they own to another user.
   * When it fails halfway they stay blocked, and you can call it again. Does
   * nothing for someone whom Filegrove does not know.
   */
  async offboard(id: UserId, { giveFilesTo }: OffboardOptions): Promise<void> {
    const newOwnerId = toUserId(giveFilesTo);

    try {
      await this.suspend(id);
    } catch (error) {
      if (hasCode(error, 'USER_NOT_FOUND')) {
        return;
      }

      throw error;
    }

    await this.api.request('post', '/v1/users/{userId}/transfer', {
      path: { userId: toUserId(id) },
      body: { toUserId: newOwnerId },
      timeoutMilliseconds: LONG_REQUEST_TIMEOUT_MILLISECONDS,
    });
  }

  private async saveAll(users: UserInput[]): Promise<User[]> {
    const savedUsers: User[] = [];
    // Core refuses a list that names someone twice. The last one counts.
    const usersById = new Map(users.map((user) => [toUserId(user.id), user]));
    const chunks = splitIntoChunks([...usersById], MAX_ITEMS_PER_REQUEST);

    for (const chunk of chunks) {
      // eslint-disable-next-line no-await-in-loop -- a long list is no flood
      const { items } = await this.api.request('put', '/v1/users', {
        body: {
          users: chunk.map(([id, user]) => ({
            id,
            ...pickKnownFields(user),
          })),
        },
        isRepeatable: true,
      });
      savedUsers.push(...items);
    }

    return savedUsers;
  }
}

/** Apps pass their whole user, and the rest is none of our business. */
function pickKnownFields<Changes extends UserChanges>({
  name,
  storageLimitBytes,
}: Changes): Pick<Changes, 'name' | 'storageLimitBytes'> {
  return { name, storageLimitBytes };
}
