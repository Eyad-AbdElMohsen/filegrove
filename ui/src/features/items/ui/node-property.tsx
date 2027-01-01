import type { NodeView, PublicNode } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useLocale } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { NodeColumn } from '../../../shared/types.js';
import { formatFileSize } from '../../../shared/utils/format-file-size.js';

type NodePropertyProps = {
  column: Exclude<NodeColumn, 'name'>;
  /** Visitors do not know the owner. */
  node: Partial<NodeView> & PublicNode;
  userId?: string;
};

/** One fact about an item, written for the user. */
export function NodeProperty({
  column,
  node,
  userId,
}: NodePropertyProps): ReactElement {
  const { messages } = useFilegrove();
  const { locale } = useLocale();

  switch (column) {
    case 'owner':
      return node.ownerId === userId ? (
        <>{messages.me}</>
      ) : (
        <bdi>{node.ownerName}</bdi>
      );

    case 'updatedAt': {
      const updatedAt = new Date(node.updatedAt);

      return (
        <time
          dateTime={node.updatedAt}
          title={updatedAt.toLocaleString(locale)}
        >
          {updatedAt.toLocaleDateString(locale, { dateStyle: 'medium' })}
        </time>
      );
    }

    case 'size':
      return (
        <>
          {node.sizeBytes === null
            ? '—'
            : formatFileSize(node.sizeBytes, locale)}
        </>
      );
  }
}
