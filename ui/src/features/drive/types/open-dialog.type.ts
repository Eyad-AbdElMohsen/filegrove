import type { Schemas } from '../../../api/types/api-client.type.js';
import type { NodeAction } from './node-action.type.js';

/** An action that asks the user for more, and the items it is for. */
export interface OpenDialog {
  action: Exclude<
    NodeAction,
    'open' | 'download' | 'star' | 'unstar' | 'trash' | 'restore'
  >;
  nodes: Schemas['NodeViewResponseDto'][];
}
