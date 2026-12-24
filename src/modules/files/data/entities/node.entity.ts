import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../../../users/entities/user.entity.js';
import { NodeType } from '../enums/node-type.enum.js';

/** A file or a folder. */
@Entity('nodes')
// The migration creates this one, because TypeORM cannot express it.
@Index('UQ_nodes_treeOwnerId_parentId_type_name', { synchronize: false })
@Index('IDX_nodes_parentId', ['parentId'])
@Index('IDX_nodes_ownerId', ['ownerId'])
@Check('CHK_nodes_type', `"type" IN ('folder', 'file')`)
@Check(
  'CHK_nodes_depth',
  `"depth" BETWEEN 1 AND CASE "type" WHEN 'folder' THEN 31 ELSE 32 END`,
)
@Check('CHK_nodes_parentId', `"parentId" <> "id"`)
export class Node {
  @PrimaryGeneratedColumn('uuid', { primaryKeyConstraintName: 'PK_nodes' })
  id: string;

  /** The user whose drive the node lives in. */
  @Column({ type: 'uuid' })
  treeOwnerId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'treeOwnerId',
    foreignKeyConstraintName: 'FK_nodes_treeOwnerId',
  })
  treeOwner: Relation<User>;

  /** The user who created the node and pays for its storage. */
  @Column({ type: 'uuid' })
  ownerId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'ownerId',
    foreignKeyConstraintName: 'FK_nodes_ownerId',
  })
  owner: Relation<User>;

  /** Null at the drive root. */
  @Column({ type: 'uuid', nullable: true })
  parentId: string | null;

  @ManyToOne(() => Node, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'parentId',
    foreignKeyConstraintName: 'FK_nodes_parentId',
  })
  parent: Relation<Node> | null;

  @Column({ type: 'text' })
  type: NodeType;

  @Column({ type: 'text' })
  name: string;

  @Column({ type: 'integer' })
  depth: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
