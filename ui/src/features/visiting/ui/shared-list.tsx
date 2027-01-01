import type { PublicNode } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { EmptyState } from '../../../shared/ui/empty-state.js';
import { ErrorState } from '../../../shared/ui/error-state.js';
import { LoadingState } from '../../../shared/ui/loading-state.js';
import { ShowMoreButton } from '../../../shared/ui/show-more-button.js';
import { isAccessLost } from '../../../shared/utils/is-access-lost.js';
import type { OpenPreview } from '../../preview/index.js';
import { useSharedFolder } from '../hooks/use-shared-folder.js';
import type { SharedItemReader } from '../types.js';
import styles from './shared-list.module.css';
import { SharedRow } from './shared-row.js';

type SharedListProps = {
  folderId: string;
  onDownload: ((fileId: string) => void) | undefined;
  onOpenFolder: (folder: PublicNode) => void;
  onPreview: (preview: OpenPreview) => void;
  reader: SharedItemReader;
};

/** What is in one shared folder. */
export function SharedList({
  folderId,
  onDownload,
  onOpenFolder,
  onPreview,
  reader,
}: SharedListProps): ReactElement {
  const { messages } = useFilegrove();
  const list = useSharedFolder(folderId, reader);
  const nodes = isAccessLost(list.error) ? undefined : list.data;

  function open(node: PublicNode): void {
    if (node.type === 'folder') {
      onOpenFolder(node);
    } else {
      onPreview({
        files: nodes?.filter(({ type }) => type === 'file') ?? [],
        firstFileId: node.id,
      });
    }
  }

  return (
    <div className={styles.area}>
      {nodes?.length === 0 && <EmptyState text={messages.emptySharedFolder} />}
      {nodes && nodes.length > 0 && (
        <ul aria-label={messages.itemsLabel} className={styles.list}>
          {nodes.map((node) => (
            <SharedRow
              key={node.id}
              node={node}
              onDownload={node.type === 'file' ? onDownload : undefined}
              onOpen={open}
            />
          ))}
        </ul>
      )}
      {list.error && (
        <ErrorState
          error={list.error}
          onRetry={() =>
            void (list.isFetchNextPageError
              ? list.fetchNextPage()
              : list.refetch())
          }
        />
      )}
      {!list.error && !nodes && <LoadingState />}
      {!list.error && list.hasNextPage && (
        <div className={styles.more}>
          <ShowMoreButton list={list} />
        </div>
      )}
    </div>
  );
}
