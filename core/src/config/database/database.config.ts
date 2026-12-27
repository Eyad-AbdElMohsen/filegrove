import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';
import { AuditEvent } from '../../modules/files/audit/entities/audit-event.entity.js';
import { AuditRetention } from '../../modules/files/audit/entities/audit-retention.entity.js';
import { Node } from '../../modules/files/data/entities/node.entity.js';
import { StorageDeletion } from '../../modules/files/data/entities/storage-deletion.entity.js';
import { NodeGrant } from '../../modules/files/permissions/entities/node-grant.entity.js';
import { OwnershipInvitation } from '../../modules/files/ownership/entities/ownership-invitation.entity.js';
import { Download } from '../../modules/files/downloads/entities/download.entity.js';
import { NodeRecent } from '../../modules/files/recents/entities/node-recent.entity.js';
import { NodeStar } from '../../modules/files/stars/entities/node-star.entity.js';
import { ShareLink } from '../../modules/files/share-links/entities/share-link.entity.js';
import { Upload } from '../../modules/files/uploads/entities/upload.entity.js';
import { User } from '../../modules/users/entities/user.entity.js';

const CONNECT_TIMEOUT_MILLISECONDS = 10_000;

/** Every migration in the folder: `.js` after a build, and `.ts` in tests. */
const MIGRATION_FILES = join(
  import.meta.dirname,
  'migrations/*.migration.{js,ts}',
);

export function createDatabaseOptions(url: string): DataSourceOptions {
  return {
    type: 'postgres',
    url,
    // Otherwise a request waits forever for a database that does not answer.
    connectTimeoutMS: CONNECT_TIMEOUT_MILLISECONDS,
    synchronize: false,
    entities: [
      Download,
      User,
      Node,
      NodeGrant,
      AuditEvent,
      AuditRetention,
      Upload,
      StorageDeletion,
      ShareLink,
      OwnershipInvitation,
      NodeRecent,
      NodeStar,
    ],
    migrations: [MIGRATION_FILES],
    migrationsTransactionMode: 'each',
    // Makes ids with gen_random_uuid(), which PostgreSQL has built in.
    uuidExtension: 'pgcrypto',
    installExtensions: false,
    // Sizes are bigint in the database and stay below Number.MAX_SAFE_INTEGER.
    parseInt8: true,
  };
}
