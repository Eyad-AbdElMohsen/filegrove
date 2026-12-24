import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../../../users/entities/user.entity.js';

/** A file on its way to storage. It holds space, but is not in the tree yet. */
@Entity('uploads')
@Index('IDX_uploads_userId', ['userId'])
@Index('IDX_uploads_expiresAt', ['expiresAt'])
@Check('CHK_uploads_sizeBytes', `"sizeBytes" >= 0`)
@Check('CHK_uploads_partSizeBytes', `"partSizeBytes" > 0`)
export class Upload {
  /** Becomes the file id, so it also names the bytes in storage. */
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'PK_uploads' })
  id: string;

  /** The uploader, who will own the file. */
  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'userId',
    foreignKeyConstraintName: 'FK_uploads_userId',
  })
  user: Relation<User>;

  /**
   * The folder the file goes to, or null for the drive root. Not a foreign
   * key: when the folder is deleted, the upload stays until its parts are gone.
   */
  @Column({ type: 'uuid', nullable: true })
  parentId: string | null;

  @Column({ type: 'text' })
  fileName: string;

  /** What the client said. Never trust it when serving the file. */
  @Column({ type: 'text' })
  mimeType: string;

  @Column({ type: 'bigint' })
  sizeBytes: number;

  /** The size of every part but the last. */
  @Column({ type: 'bigint' })
  partSizeBytes: number;

  @Column({ type: 'text' })
  storageUploadId: string;

  @Column({ type: 'timestamptz' })
  expiresAt: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
