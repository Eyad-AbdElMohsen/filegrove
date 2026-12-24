import {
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
import { Node } from '../../data/entities/node.entity.js';

/** A view-only link to one node. Its token is computed, never stored. */
@Entity('shareLinks')
@Index('IDX_shareLinks_nodeId_createdAt_id', ['nodeId', 'createdAt', 'id'])
export class ShareLink {
  @PrimaryGeneratedColumn('uuid', { primaryKeyConstraintName: 'PK_shareLinks' })
  id: string;

  @Column({ type: 'uuid' })
  nodeId: string;

  @ManyToOne(() => Node, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'nodeId',
    foreignKeyConstraintName: 'FK_shareLinks_nodeId',
  })
  node: Relation<Node>;

  /** The link works only while this user may share the node. */
  @Column({ type: 'uuid' })
  creatorId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'creatorId',
    foreignKeyConstraintName: 'FK_shareLinks_creatorId',
  })
  creator: Relation<User>;

  @Column({ type: 'text', nullable: true })
  passwordHash: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date | null;

  @Column({ type: 'boolean' })
  allowDownload: boolean;

  /** Grows when the password or expiry changes, which ends open visits. */
  @Column({ type: 'integer', default: 1 })
  version: number;

  /** In milliseconds like a JavaScript date, so it can be part of a cursor. */
  @CreateDateColumn({ type: 'timestamptz', precision: 3 })
  createdAt: Date;
}
