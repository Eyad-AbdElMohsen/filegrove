import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CurrentUserController } from './controllers/current-user.controller.js';
import { UsersController } from './controllers/users.controller.js';
import { User } from './entities/user.entity.js';
import { SaveUsersQuery } from './queries/save-users.query.js';
import { UpdateUserQuery } from './queries/update-user.query.js';
import { UsersService } from './services/users.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController, CurrentUserController],
  providers: [UsersService, SaveUsersQuery, UpdateUserQuery],
  exports: [UsersService],
})
export class UsersModule {}
