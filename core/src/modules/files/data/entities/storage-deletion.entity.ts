import { Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

/**
 * Bytes that nobody needs any more. The row is saved together with the change
 * that made them useless, and a job deletes them from storage afterwards.
 */
@Entity('storageDeletions')
export class StorageDeletion {
  @PrimaryColumn({
    type: 'uuid',
    primaryKeyConstraintName: 'PK_storageDeletions',
  })
  fileId: string;

  /** Set when the upload may not be complete, so its parts must go too. */
  @Column({ type: 'text', nullable: true })
  storageUploadId: string | null;

  /** Zips and files are in different places. */
  @Column({ type: 'boolean', default: false })
  isZip: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
