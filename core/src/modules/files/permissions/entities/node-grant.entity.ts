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
import { Node } from '../../data/entities/node.entity.js';
import { NodeRole } from '../enums/node-role.enum.js';

/** A role given to a user on one node. Everything inside it inherits it. */
@Entity('nodeGrants')
@Index('IDX_nodeGrants_userId_createdAt_nodeId', [
  'userId',
  'createdAt',
  'nodeId',
])
@Check('CHK_nodeGrants_role', `"role" IN ('viewer', 'editor')`)
export class NodeGrant {
  @PrimaryColumn({
    type: 'uuid',
    primaryKeyConstraintName: 'PK_nodeGrants',
  })
  nodeId: string;

  @ManyToOne(() => Node, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'nodeId',
    foreignKeyConstraintName: 'FK_nodeGrants_nodeId',
  })
  node: Relation<Node>;

  @PrimaryColumn({
    type: 'uuid',
    primaryKeyConstraintName: 'PK_nodeGrants',
  })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'userId',
    foreignKeyConstraintName: 'FK_nodeGrants_userId',
  })
  user: Relation<User>;

  @Column({ type: 'text' })
  role: NodeRole;

  /** In milliseconds like a JavaScript date, so it can be part of a cursor. */
  @CreateDateColumn({ type: 'timestamptz', precision: 3 })
  createdAt: Date;
}
