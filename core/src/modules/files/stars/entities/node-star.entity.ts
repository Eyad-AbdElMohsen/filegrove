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

/** An item a user marked. Stars are private to that user. */
@Entity('nodeStars')
@Index('IDX_nodeStars_userId_starredAt_nodeId', [
  'userId',
  'starredAt',
  'nodeId',
])
export class NodeStar {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'PK_nodeStars' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'userId',
    foreignKeyConstraintName: 'FK_nodeStars_userId',
  })
  user: Relation<User>;

  @Index('IDX_nodeStars_nodeId')
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'PK_nodeStars' })
  nodeId: string;

  @ManyToOne(() => Node, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'nodeId',
    foreignKeyConstraintName: 'FK_nodeStars_nodeId',
  })
  node: Relation<Node>;

  /** In milliseconds like a JavaScript date, so it can be part of a cursor. */
  @Column({ type: 'timestamptz', precision: 3, default: () => 'now()' })
  starredAt: Date;
}
