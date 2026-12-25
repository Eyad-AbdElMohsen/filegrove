import type { Schemas } from '../../src/api/types/api-client.type.js';

export const MONA: Schemas['UserResponseDto'] = {
  id: 'mona',
  name: 'Mona',
  status: 'active',
  storageLimitBytes: 1024 ** 3,
};
