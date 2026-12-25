import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { EnvironmentConfig } from '../../../config/environment/environment.config.js';
import type { EntityManager } from 'typeorm';
import type { SaveUserDto } from '../dtos/save-user.dto.js';
import { User } from '../entities/user.entity.js';
import { UserStatus } from '../enums/user-status.enum.js';
import { SaveUsersQuery } from '../queries/save-users.query.js';
import { UpdateUserQuery } from '../queries/update-user.query.js';
import type { UserChanges } from '../types/user-changes.type.js';
import type { UserToSave } from '../types/user-to-save.type.js';
import { assertActive } from '../utilities/assert-active.utility.js';
import { createUserNotFoundException } from '../utilities/create-user-not-found-exception.utility.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly saveUsersQuery: SaveUsersQuery,
    private readonly updateUserQuery: UpdateUserQuery,
    private readonly config: ConfigService<EnvironmentConfig, true>,
  ) {}

  /** Creates the user, or updates them if they already exist. */
  async save(
    externalId: string,
    { name, storageLimitBytes }: SaveUserDto,
  ): Promise<User> {
    const [user = null] = await this.saveAll([
      { externalId, name, storageLimitBytes },
    ]);

    return this.assertFound(user);
  }

  /** Returns the users in the order of the input. */
  async saveAll(users: UserToSave[]): Promise<User[]> {
    const savedUsers = await this.saveUsersQuery.execute(
      users,
      this.config.get('DEFAULT_STORAGE_LIMIT_BYTES', { infer: true }),
    );
    const usersByExternalId = new Map(
      savedUsers.map((user) => [user.externalId, user]),
    );

    return users.flatMap(
      ({ externalId }) => usersByExternalId.get(externalId) ?? [],
    );
  }

  async update(externalId: string, changes: UserChanges): Promise<User> {
    return this.assertFound(
      await this.updateUserQuery.execute(externalId, changes),
    );
  }

  /** Inside a transaction, pass its manager to stay on one connection. */
  async getByExternalId(
    externalId: string,
    manager: EntityManager = this.users.manager,
  ): Promise<User> {
    const user = await manager.findOneBy(User, { externalId });

    return this.assertFound(user);
  }

  findById(id: string): Promise<User | null> {
    return this.users.findOneBy({ id });
  }

  findByIds(ids: string[], manager: EntityManager): Promise<User[]> {
    return manager.findBy(User, { id: In(ids) });
  }

  /** A suspension waits until the transaction ends, so nothing follows it. */
  async requireActive(id: string, manager: EntityManager): Promise<void> {
    const user = await manager.findOne(User, {
      where: { id },
      lock: { mode: 'pessimistic_read' },
    });

    assertActive(this.assertFound(user));
  }

  async findActiveIds(
    ids: string[],
    manager: EntityManager,
  ): Promise<Set<string>> {
    const users = await manager.find(User, {
      select: { id: true },
      where: { id: In(ids), status: UserStatus.Active },
    });

    return new Set(users.map(({ id }) => id));
  }

  private assertFound(user: User | null): User {
    if (!user) {
      throw createUserNotFoundException();
    }

    return user;
  }
}
