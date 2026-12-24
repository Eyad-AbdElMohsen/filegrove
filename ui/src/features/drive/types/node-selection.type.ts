import type { Key, Selection } from 'react-aria-components';
import type { Schemas } from '../../../api/types/api-client.type.js';

export interface NodeSelection {
  selectedIds: ReadonlySet<Key>;
  selectedNodes: Schemas['NodeViewResponseDto'][];
  select: (selection: Selection) => void;
}
