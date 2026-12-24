import { HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { ErrorCode } from '../../../common/enums/error-code.enum.js';
import { AppException } from '../../../common/exceptions/app.exception.js';
import { EnvironmentConfig } from '../../../config/environment/environment.config.js';
import type { EntityManager } from 'typeorm';
import { SaveUserDto } from '../dtos/save-user.dto.js';
import { User } from '../entities/user.entity.js';
import { UserStatus } from '../enums/user-status.enum.js';
import { SaveUserQuery } from '../queries/save-user.query.js';
import { assertActive } from '../utilities/assert-active.utility.js';
import { SetUserStatusQuery } from '../queries/set-user-status.query.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly saveUserQuery: SaveUserQuery,
    private readonly setUserStatusQuery: SetUserStatusQuery,
    private readonly config: ConfigService<EnvironmentConfig, true>,
  ) {}

  save(externalId: string, input: SaveUserDto): Promise<User> {
    return this.saveUserQuery.execute({
      externalId,
      name: input.name,
      storageLimitBytes: input.storageLimitBytes ?? null,
      defaultStorageLimitBytes: this.config.get('DEFAULT_STORAGE_LIMIT_BYTES', {
        infer: true,
      }),
    });
  }

  async setStatus(externalId: string, status: UserStatus): Promise<User> {
    const user = await this.setUserStatusQuery.execute(externalId, status);

    return this.assertFound(user);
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
      throw new AppException(
        HttpStatus.NOT_FOUND,
        ErrorCode.UserNotFound,
        'The user does not exist.',
      );
    }

    return user;
  }
}
