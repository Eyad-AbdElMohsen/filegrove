import type { Schemas } from '../../src/api/types/api-client.type.js';

export const MONA: Schemas['UserResponseDto'] = {
  id: 'user-mona',
  externalId: 'mona',
  name: 'Mona',
  status: 'active',
  storageLimitBytes: 1024 ** 3,
};
