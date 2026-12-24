import { randomUUID } from 'node:crypto';
import { createApiClient } from '../../../src/api/services/api-client.service.js';
import type { ApiClient } from '../../../src/api/types/api-client.type.js';
import { getToken } from './get-token.js';

const API_URL = process.env.VITE_FILEGROVE_API_URL ?? 'http://localhost:3000';

/** A new user with an empty drive, and a client to fill it. */
export function createUserClient(): { api: ApiClient; userName: string } {
  const userName = `user-${randomUUID()}`;

  return {
    api: createApiClient(API_URL, () => getToken(userName)),
    userName,
  };
}
