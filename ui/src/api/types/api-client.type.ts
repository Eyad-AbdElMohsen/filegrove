import type { Client } from 'openapi-fetch';
import type { components, paths } from '../generated/filegrove-api.type.js';

export type ApiClient = Client<paths>;

export type Schemas = components['schemas'];

/** The codes of core, and ours for what fails without an answer from it. */
export type FailureCode =
  | Schemas['ErrorDto']['code']
  | 'FILE_CHANGED'
  | 'NETWORK_FAILED'
  | 'STORAGE_FAILED'
  | 'TOKEN_FAILED'
  | 'UNKNOWN'
  | 'ZIP_FAILED';
