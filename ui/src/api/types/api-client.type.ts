import type { Client } from 'openapi-fetch';
import type { components, paths } from '../generated/filegrove-api.type.js';

export type ApiClient = Client<paths>;

export type Schemas = components['schemas'];
