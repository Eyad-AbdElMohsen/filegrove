import type { NodeView } from '@filegrove/sdk';
import { getNodeKind } from '../../items/index.js';
import type { SortField } from '../../../shared/types.js';
import type { Sort } from '../types.js';

/**
 * Puts items in order, with folders first like core does. Items that are the
 * same go by name.
 */
export function sortNodes(
  nodes: NodeView[],
  sort: Sort,
  locale: string,
): NodeView[] {
  if (!sort) {
    return nodes;
  }

  // So "file 2" comes before "file 10".
  const collator = new Intl.Collator(locale, { numeric: true });
  const sign = sort.direction === 'ascending' ? 1 : -1;

  return nodes.toSorted(
    (first, second) =>
      compareFolders(first, second) ||
      sign * compare(first, second, { collator, field: sort.field }) ||
      collator.compare(first.name, second.name),
  );
}

function compareFolders(first: NodeView, second: NodeView): number {
  return Number(second.type === 'folder') - Number(first.type === 'folder');
}

function compare(
  first: NodeView,
  second: NodeView,
  { collator, field }: { collator: Intl.Collator; field: SortField },
): number {
  switch (field) {
    case 'name':
      return collator.compare(first.name, second.name);

    case 'owner':
      return collator.compare(first.ownerName, second.ownerName);

    case 'updatedAt':
      return Date.parse(first.updatedAt) - Date.parse(second.updatedAt);

    case 'size':
      return (first.sizeBytes ?? 0) - (second.sizeBytes ?? 0);

    case 'kind':
      return collator.compare(getNodeKind(first), getNodeKind(second));
  }
}
