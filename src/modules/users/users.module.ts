import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CurrentUserController } from './controllers/current-user.controller.js';
import { UsersController } from './controllers/users.controller.js';
import { User } from './entities/user.entity.js';
import { SaveUserQuery } from './queries/save-user.query.js';
import { SetUserStatusQuery } from './queries/set-user-status.query.js';
import { UsersService } from './services/users.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController, CurrentUserController],
  providers: [UsersService, SaveUserQuery, SetUserStatusQuery],
  exports: [UsersService],
})
export class UsersModule {}
