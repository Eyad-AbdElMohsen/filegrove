import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useLocale } from 'react-aria-components';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { formatFileSize } from '../../../i18n/utilities/format-file-size.utility.js';
import type { NodeColumn } from '../types/node-column.type.js';

/** One fact about an item, written for the user. */
export function NodeProperty({
  column,
  node,
  userId,
}: {
  column: Exclude<NodeColumn, 'name'>;
  /** Visitors do not know the owner. */
  node: Partial<NodeView> & Schemas['PublicNodeResponseDto'];
  userId?: string;
}): ReactElement {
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
