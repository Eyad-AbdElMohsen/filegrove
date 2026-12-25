import type { NodeView } from '@filegrove/sdk';
import type { Key, Selection } from 'react-aria-components';

export interface NodeSelection {
  selectedIds: ReadonlySet<Key>;
  selectedNodes: NodeView[];
  select: (selection: Selection) => void;
}
