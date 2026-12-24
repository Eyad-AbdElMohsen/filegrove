import { HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ErrorCode } from '../../../common/enums/error-code.enum.js';
import { AppException } from '../../../common/exceptions/app.exception.js';
import { EnvironmentConfig } from '../../../config/environment/environment.config.js';
import { SaveUserDto } from '../dtos/save-user.dto.js';
import { User } from '../entities/user.entity.js';
import { UserStatus } from '../enums/user-status.enum.js';
import { SaveUserQuery } from '../queries/save-user.query.js';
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

  async getByExternalId(externalId: string): Promise<User> {
    const user = await this.users.findOneBy({ externalId });

    return this.assertFound(user);
  }

  findById(id: string): Promise<User | null> {
    return this.users.findOneBy({ id });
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
