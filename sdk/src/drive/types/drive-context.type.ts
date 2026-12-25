import type { ApiClient } from '../../api/services/api-client.service.js';
import type { ChangeListener } from './drive-change.type.js';
import type { DriveSession } from './drive-session.type.js';

/** What the parts of a drive share. */
export interface DriveContext {
  api: ApiClient;
  reportChange: ChangeListener;
  getSession: () => Promise<DriveSession>;
  /** Aborted when the client is closed. */
  signal: AbortSignal;
}
