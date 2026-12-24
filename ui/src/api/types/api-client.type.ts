import type { Client } from 'openapi-fetch';
import type { components, paths } from '../generated/filegrove-api.type.js';

export type ApiClient = Client<paths>;

export type Schemas = components['schemas'];

/** The codes of core, and two for requests that never got an answer from it. */
export type FailureCode =
  Schemas['ErrorDto']['code'] | 'NETWORK_FAILED' | 'TOKEN_FAILED' | 'UNKNOWN';
