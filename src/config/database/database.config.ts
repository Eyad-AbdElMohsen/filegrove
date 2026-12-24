import type { DataSourceOptions } from 'typeorm';
import { AuditEvent } from '../../modules/files/audit/entities/audit-event.entity.js';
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
import { CreateUsers1798102800000 } from './migrations/1798102800000-create-users.migration.js';
import { CreateNodes1798106400000 } from './migrations/1798106400000-create-nodes.migration.js';
import { CreateAuditEvents1798106460000 } from './migrations/1798106460000-create-audit-events.migration.js';
import { CreateNodeGrants1798110000000 } from './migrations/1798110000000-create-node-grants.migration.js';
import { AddTrash1798113600000 } from './migrations/1798113600000-add-trash.migration.js';
import { CreateUploads1798117200000 } from './migrations/1798117200000-create-uploads.migration.js';
import { AddFiles1798120800000 } from './migrations/1798120800000-add-files.migration.js';
import { AddLinkAccess1798124400000 } from './migrations/1798124400000-add-link-access.migration.js';
import { CreateShareLinks1798128000000 } from './migrations/1798128000000-create-share-links.migration.js';
import { AddContentReplacement1798131600000 } from './migrations/1798131600000-add-content-replacement.migration.js';
import { AddNameSearch1798142400000 } from './migrations/1798142400000-add-name-search.migration.js';
import { AddAuditEventIndexes1798149600000 } from './migrations/1798149600000-add-audit-event-indexes.migration.js';
import { AddZipDeletions1798153200000 } from './migrations/1798153200000-add-zip-deletions.migration.js';
import { AddOpenUploadsIndex1798156800000 } from './migrations/1798156800000-add-open-uploads-index.migration.js';
import { AddUploadRequestId1798160400000 } from './migrations/1798160400000-add-upload-request-id.migration.js';
import { CreateDownloads1798146000000 } from './migrations/1798146000000-create-downloads.migration.js';
import { CreateNodeStarsAndRecents1798138800000 } from './migrations/1798138800000-create-node-stars-and-recents.migration.js';
import { CreateOwnershipInvitations1798135200000 } from './migrations/1798135200000-create-ownership-invitations.migration.js';

const CONNECT_TIMEOUT_MILLISECONDS = 10_000;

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
      Upload,
      StorageDeletion,
      ShareLink,
      OwnershipInvitation,
      NodeRecent,
      NodeStar,
    ],
    migrations: [
      CreateUsers1798102800000,
      CreateNodes1798106400000,
      CreateAuditEvents1798106460000,
      CreateNodeGrants1798110000000,
      AddTrash1798113600000,
      CreateUploads1798117200000,
      AddFiles1798120800000,
      AddLinkAccess1798124400000,
      CreateShareLinks1798128000000,
      AddContentReplacement1798131600000,
      CreateOwnershipInvitations1798135200000,
      CreateNodeStarsAndRecents1798138800000,
      AddNameSearch1798142400000,
      CreateDownloads1798146000000,
      AddAuditEventIndexes1798149600000,
      AddZipDeletions1798153200000,
      AddOpenUploadsIndex1798156800000,
      AddUploadRequestId1798160400000,
    ],
    migrationsTransactionMode: 'each',
    // Makes ids with gen_random_uuid(), which PostgreSQL has built in.
    uuidExtension: 'pgcrypto',
    installExtensions: false,
    // Sizes are bigint in the database and stay below Number.MAX_SAFE_INTEGER.
    parseInt8: true,
  };
}
