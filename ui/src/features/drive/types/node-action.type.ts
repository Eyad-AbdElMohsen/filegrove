import type { Schemas } from '../../../api/types/api-client.type.js';

/** What a user can do with one or more items. */
export type NodeAction =
  | 'open'
  | 'download'
  | 'share'
  | 'offer'
  | 'star'
  | 'unstar'
  | 'rename'
  | 'replace'
  | 'move'
  | 'group'
  | 'trash'
  | 'restore'
  | 'delete'
  | 'remove'
  | 'leave';

export interface NodeActionRule {
  action: NodeAction;
  isForMany: boolean;

  /** Must be true for each of the items. */
  isAllowed: (
    node: Schemas['NodeViewResponseDto'],
    nodes: Schemas['NodeViewResponseDto'][],
  ) => boolean;
}
