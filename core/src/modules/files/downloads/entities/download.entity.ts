import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../../../users/entities/user.entity.js';
import { DownloadStatus } from '../enums/download-status.enum.js';

/** A zip that a job builds. */
@Entity('downloads')
@Index('IDX_downloads_userId', ['userId'])
@Index('IDX_downloads_expiresAt', ['expiresAt'])
@Check('CHK_downloads_fileId', `("status" = 'ready') = ("fileId" IS NOT NULL)`)
@Check('CHK_downloads_status', `"status" IN ('pending', 'ready', 'failed')`)
export class Download {
  @PrimaryGeneratedColumn('uuid', { primaryKeyConstraintName: 'PK_downloads' })
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'userId',
    foreignKeyConstraintName: 'FK_downloads_userId',
  })
  user: Relation<User>;

  @Column({ type: 'uuid', array: true })
  nodeIds: string[];

  @Column({ type: 'text' })
  fileName: string;

  @Column({ type: 'text', default: DownloadStatus.Pending })
  status: DownloadStatus;

  /** Names the bytes of the zip in storage. Null until it is ready. */
  @Column({ type: 'uuid', nullable: true })
  fileId: string | null;

  /** The content inside the zip, to check later that the user may have it. */
  @Column({ type: 'uuid', array: true, default: [] })
  archivedFileIds: string[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @Column({ type: 'timestamptz' })
  expiresAt: Date;
}
