import type { NodeView } from '@filegrove/sdk';
import type { ReactElement, ReactNode } from 'react';
import { useLocale } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { NodeProperty, useNodeDetails } from '../../items/index.js';
import { useItemCount } from '../hooks/use-item-count.js';
import styles from './details-drawer.module.css';

type DetailsListProps = { node: NodeView; userId: string };

export function DetailsList({ node, userId }: DetailsListProps): ReactElement {
  const { messages } = useFilegrove();
  const { locale } = useLocale();
  const { data: details } = useNodeDetails(node.id);
  const count = useItemCount(node);
  const path = details?.ancestors.map(({ name }) => name).join(' / ');

  return (
    <dl className={styles.list}>
      <Detail term={messages.type}>
        {node.type === 'folder' ? messages.folder : getExtension(node)}
      </Detail>
      {node.type === 'file' ? (
        <Detail term={messages.columns.size}>
          <NodeProperty column="size" node={node} />
        </Detail>
      ) : (
        <Detail term={messages.contents}>{count ?? '…'}</Detail>
      )}
      <Detail term={messages.columns.owner}>
        <NodeProperty column="owner" node={node} userId={userId} />
      </Detail>
      <Detail term={messages.columns.updatedAt}>
        <NodeProperty column="updatedAt" node={node} />
      </Detail>
      <Detail term={messages.createdAt}>
        {new Date(node.createdAt).toLocaleDateString(locale, {
          dateStyle: 'medium',
        })}
      </Detail>
      {path && (
        <Detail term={messages.location}>
          <bdi>{path}</bdi>
        </Detail>
      )}
    </dl>
  );
}

type DetailProps = { term: string; children: ReactNode };

function Detail({ term, children }: DetailProps): ReactElement {
  return (
    <div className={styles.detail}>
      <dt>{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** PDF for report.pdf. A name without an extension says it is a file. */
function getExtension({ mimeType, name }: NodeView): string {
  const dot = name.lastIndexOf('.');

  return dot > 0 ? name.slice(dot + 1).toUpperCase() : (mimeType ?? '—');
}
