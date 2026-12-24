import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { isAccessLost } from '../../../api/utilities/is-access-lost.utility.js';
import { Button } from '../../../common/components/button.component.js';
import { ErrorState } from '../../../common/components/error-state.component.js';
import { LoadingState } from '../../../common/components/loading-state.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { OpenPreview } from '../../preview/types/open-preview.type.js';
import { useSharedFolder } from '../hooks/use-shared-folder.hook.js';
import type { SharedItemReader } from '../types/shared-item-reader.type.js';
import styles from './shared-list.module.css';
import { SharedRow } from './shared-row.component.js';

/** What is in one shared folder. */
export function SharedList({
  folderId,
  onDownload,
  onOpenFolder,
  onPreview,
  reader,
}: {
  folderId: string;
  onDownload: ((fileId: string) => void) | undefined;
  onOpenFolder: (folder: Schemas['PublicNodeResponseDto']) => void;
  onPreview: (preview: OpenPreview) => void;
  reader: SharedItemReader;
}): ReactElement {
  const { messages } = useFilegrove();
  const list = useSharedFolder(folderId, reader);
  const nodes = isAccessLost(list.error) ? undefined : list.data;

  function open(node: Schemas['PublicNodeResponseDto']): void {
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
      {nodes?.length === 0 && (
        <p className={styles.empty}>{messages.emptySharedFolder}</p>
      )}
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
          <Button
            isPending={list.isFetchingNextPage}
            onPress={() => void list.fetchNextPage()}
          >
            {messages.showMore}
          </Button>
        </div>
      )}
    </div>
  );
}
