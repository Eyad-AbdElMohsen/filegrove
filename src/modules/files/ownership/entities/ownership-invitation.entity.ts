import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../../../users/entities/user.entity.js';
import { Node } from '../../data/entities/node.entity.js';

/**
 * An offer to take over an item. The row goes away with the answer, and the
 * audit events keep the history.
 */
@Entity('ownershipInvitations')
@Unique('UQ_ownershipInvitations_nodeId', ['nodeId'])
@Index('IDX_ownershipInvitations_fromUserId_createdAt_id', [
  'fromUserId',
  'createdAt',
  'id',
])
@Index('IDX_ownershipInvitations_toUserId_createdAt_id', [
  'toUserId',
  'createdAt',
  'id',
])
@Check('CHK_ownershipInvitations_toUserId', `"toUserId" <> "fromUserId"`)
export class OwnershipInvitation {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'PK_ownershipInvitations',
  })
  id: string;

  @Column({ type: 'uuid' })
  nodeId: string;

  @ManyToOne(() => Node, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'nodeId',
    foreignKeyConstraintName: 'FK_ownershipInvitations_nodeId',
  })
  node: Relation<Node>;

  /** The owner when the invitation was sent. */
  @Column({ type: 'uuid' })
  fromUserId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'fromUserId',
    foreignKeyConstraintName: 'FK_ownershipInvitations_fromUserId',
  })
  fromUser: Relation<User>;

  @Column({ type: 'uuid' })
  toUserId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'toUserId',
    foreignKeyConstraintName: 'FK_ownershipInvitations_toUserId',
  })
  toUser: Relation<User>;

  /** In milliseconds like a JavaScript date, so it can be part of a cursor. */
  @CreateDateColumn({ type: 'timestamptz', precision: 3 })
  createdAt: Date;
}
