import type { MutationKey } from '@tanstack/react-query';
import type { ApiClient } from '../../../api/types/api-client.type.js';
import type { FilegroveChange } from '../../../types/filegrove-change.type.js';

/** How to change items in core, and what to tell the app about it. */
export interface NodeChange<Input, Data> {
  send: (api: ApiClient, input: Input) => Promise<{ data?: Data }>;

  /** Without it, or with null, the app is told nothing. */
  describe?: (input: Input, data: Data | undefined) => FilegroveChange | null;

  /** For finding the change while it is pending. */
  mutationKey?: MutationKey;
}
