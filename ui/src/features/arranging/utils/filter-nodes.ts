import type { NodeView } from '@filegrove/sdk';
import { getNodeKind } from '../../items/index.js';
import { KINDS_OF_FILTER } from '../constants.js';
import type { KindFilter } from '../../../shared/types.js';

/** Keeps the items of one type. */
export function filterNodes(nodes: NodeView[], filter: KindFilter): NodeView[] {
  if (filter === 'all') {
    return nodes;
  }

  if (filter === 'others') {
    const namedKinds = Object.values(KINDS_OF_FILTER).flat();

    return nodes.filter((node) => !namedKinds.includes(getNodeKind(node)));
  }

  return nodes.filter((node) =>
    KINDS_OF_FILTER[filter].includes(getNodeKind(node)),
  );
}
