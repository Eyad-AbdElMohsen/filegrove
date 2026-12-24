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
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../../../users/entities/user.entity.js';
import type { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeType } from '../enums/node-type.enum.js';

/** A file or a folder. */
@Entity('nodes')
// The migrations create these two, because TypeORM cannot express them.
@Index('UQ_nodes_containerId_type_name', { synchronize: false })
@Index('IDX_nodes_treeOwnerId_name_search', { synchronize: false })
@Index('IDX_nodes_parentId', ['parentId'])
@Index('IDX_nodes_ownerId', ['ownerId'])
@Index('IDX_nodes_ownerId_treeOwnerId', ['ownerId', 'treeOwnerId'], {
  where: '"ownerId" <> "treeOwnerId"',
})
@Index('IDX_nodes_ownerId_trashedAt_id', ['ownerId', 'trashedAt', 'id'], {
  where: '"trashedAt" IS NOT NULL',
})
@Index('IDX_nodes_trashedAt', ['trashedAt'], {
  where: '"trashedAt" IS NOT NULL',
})
@Check(
  'CHK_nodes_containerId',
  `"containerId" = COALESCE("parentId", "treeOwnerId")`,
)
@Index('IDX_nodes_ownerId_sizeBytes_id', ['ownerId', 'sizeBytes', 'id'], {
  where: `"type" = 'file'`,
})
@Unique('UQ_nodes_fileId', ['fileId'])
@Check(
  'CHK_nodes_file',
  `CASE "type"
     WHEN 'file' THEN num_nulls("fileId", "mimeType", "sizeBytes") = 0
     ELSE num_nonnulls("fileId", "mimeType", "sizeBytes") = 0
   END`,
)
@Check('CHK_nodes_sizeBytes', `"sizeBytes" >= 0`)
@Check('CHK_nodes_type', `"type" IN ('folder', 'file')`)
@Check(
  'CHK_nodes_depth',
  `"depth" BETWEEN 1 AND CASE "type" WHEN 'folder' THEN 31 ELSE 32 END`,
)
@Check('CHK_nodes_linkAccess', `"linkAccess" IN ('viewer', 'editor')`)
@Check(
  'CHK_nodes_linkAccessSetById',
  `num_nulls("linkAccess", "linkAccessSetById") IN (0, 2)`,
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

  @ManyToOne(() => Node, { onDelete: 'NO ACTION' })
  @JoinColumn({
    name: 'parentId',
    foreignKeyConstraintName: 'FK_nodes_parentId',
  })
  parent: Relation<Node> | null;

  /** The parent folder, or the drive owner at the root. Never null. */
  @Column({ type: 'uuid' })
  containerId: string;

  @Column({ type: 'text' })
  type: NodeType;

  @Column({ type: 'text' })
  name: string;

  @Column({ type: 'integer' })
  depth: number;

  /**
   * Set only on the item someone trashed. Everything inside it is in trash too.
   * In milliseconds like a JavaScript date, so it can be part of a cursor.
   */
  @Column({ type: 'timestamptz', precision: 3, nullable: true })
  trashedAt: Date | null;

  /**
   * What anyone with the link may do here and in everything inside. Set only
   * where someone turned it on. LinkAccessService decides if it still works.
   */
  @Column({ type: 'text', nullable: true })
  linkAccess: NodeRole | null;

  @Column({ type: 'uuid', nullable: true })
  linkAccessSetById: string | null;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'linkAccessSetById',
    foreignKeyConstraintName: 'FK_nodes_linkAccessSetById',
  })
  linkAccessSetBy: Relation<User> | null;

  /** Names the bytes in storage. Null for folders, like the next two. */
  @Column({ type: 'uuid', nullable: true })
  fileId: string | null;

  /** What the uploader said. Never trust it when serving the file. */
  @Column({ type: 'text', nullable: true })
  mimeType: string | null;

  @Column({ type: 'bigint', nullable: true })
  sizeBytes: number | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
