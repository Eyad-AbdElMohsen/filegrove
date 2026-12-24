import { Module } from '@nestjs/common';
import { UsersModule } from '../../users/users.module.js';
import { AuditModule } from '../audit/audit.module.js';
import { DataModule } from '../data/data.module.js';
import { PermissionsModule } from '../permissions/permissions.module.js';
import { GrantsController } from './controllers/grants.controller.js';
import { GrantsService } from './services/grants.service.js';
import { ListMembersService } from './services/list-members.service.js';

@Module({
  imports: [AuditModule, DataModule, PermissionsModule, UsersModule],
  controllers: [GrantsController],
  providers: [GrantsService, ListMembersService],
})
export class SharingModule {}
