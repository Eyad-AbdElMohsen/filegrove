import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFolderHasItems } from '../hooks/use-folder-has-items.js';
import { NodeIcon } from './node-icon.js';

type ItemIconProps = { node: NodeView };

/**
 * The icon of an item in the drive of a user. A folder with something inside
 * looks full. What is in the trash is not asked about.
 */
export function ItemIcon({ node }: ItemIconProps): ReactElement {
  const isFull = useFolderHasItems(
    node.type === 'folder' && !node.isInTrash ? node.id : undefined,
  );

  return (
    <NodeIcon
      isFull={isFull}
      mimeType={node.mimeType}
      name={node.name}
      type={node.type}
    />
  );
}
