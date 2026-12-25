import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { UserStatus } from '../enums/user-status.enum.js';

@Entity('users')
@Unique('UQ_users_externalId', ['externalId'])
@Check('CHK_users_status', `"status" IN ('active', 'suspended')`)
@Check(
  'CHK_users_storageLimitBytes',
  `"storageLimitBytes" BETWEEN 0 AND 9007199254740991`,
)
export class User {
  /** Stays inside core. Clients only see `externalId`, as `id` or `userId`. */
  @PrimaryGeneratedColumn('uuid', { primaryKeyConstraintName: 'PK_users' })
  id: string;

  /** The id of this user in the host app. */
  @Column({ type: 'text' })
  externalId: string;

  @Column({ type: 'text' })
  name: string;

  @Column({ type: 'text', default: UserStatus.Active })
  status: UserStatus;

  @Column({ type: 'bigint' })
  storageLimitBytes: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
