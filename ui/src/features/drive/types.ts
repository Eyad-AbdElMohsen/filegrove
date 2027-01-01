import type { NodeView } from '@filegrove/sdk';
import type { NodeAction } from '../../shared/types.js';

/** An action that asks the user for more, and the items it is for. */
export type OpenDialog = {
  action: Exclude<
    NodeAction,
    | 'open'
    | 'details'
    | 'download'
    | 'star'
    | 'unstar'
    | 'cut'
    | 'trash'
    | 'restore'
  >;
  nodes: NodeView[];
};
