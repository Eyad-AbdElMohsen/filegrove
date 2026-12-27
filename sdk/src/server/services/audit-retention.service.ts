import type { ApiClient } from '../../api/services/api-client.service.js';
import type {
  AuditRetention,
  AuditRetentionChanges,
} from '../../api/types/model.type.js';

/** How many days the history of changes stays. `null` means forever. */
export class AuditRetentionService {
  constructor(private readonly api: ApiClient) {}

  get(): Promise<AuditRetention> {
    return this.api.request('get', '/v1/audit-retention', {});
  }

  /**
   * Changes only what you pass, for the whole of Filegrove. Older events are
   * deleted for good, once a day.
   */
  update(changes: AuditRetentionChanges): Promise<AuditRetention> {
    return this.api.request('patch', '/v1/audit-retention', { body: changes });
  }
}
