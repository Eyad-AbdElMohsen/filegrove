import type { NodeView } from '@filegrove/sdk';
import type { NodeAction } from '../../shared/types.js';

/** An action that asks the user for more, and the items it is for. */
export type OpenDialog = {
  action: Exclude<
    NodeAction,
    'open' | 'download' | 'star' | 'unstar' | 'trash' | 'restore'
  >;
  nodes: NodeView[];
};
