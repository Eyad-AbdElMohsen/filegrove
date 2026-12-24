import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../../../users/entities/user.entity.js';
import { Node } from '../../data/entities/node.entity.js';

/** The last time a user worked with a file. */
@Entity('nodeRecents')
@Index('IDX_nodeRecents_userId_usedAt_nodeId', ['userId', 'usedAt', 'nodeId'])
export class NodeRecent {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'PK_nodeRecents' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'userId',
    foreignKeyConstraintName: 'FK_nodeRecents_userId',
  })
  user: Relation<User>;

  @Index('IDX_nodeRecents_nodeId')
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'PK_nodeRecents' })
  nodeId: string;

  @ManyToOne(() => Node, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'nodeId',
    foreignKeyConstraintName: 'FK_nodeRecents_nodeId',
  })
  node: Relation<Node>;

  /** In milliseconds like a JavaScript date, so it can be part of a cursor. */
  @Column({ type: 'timestamptz', precision: 3, default: () => 'now()' })
  usedAt: Date;
}
