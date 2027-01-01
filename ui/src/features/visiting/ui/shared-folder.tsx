import type { PublicNode } from '@filegrove/sdk';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { FilegroveSharedProps } from '../../../shared/types.js';
import { Button } from '../../../shared/ui/button.js';
import { Notice } from '../../../shared/ui/notice.js';
import { PreviewDialog } from '../../preview/index.js';
import type { OpenPreview } from '../../preview/index.js';
import { useSharedDownload } from '../hooks/use-shared-download.js';
import type { SharedItemReader } from '../types.js';
import styles from './shared-folder.module.css';
import { SharedList } from './shared-list.js';
import { SharedPath } from './shared-path.js';

type SharedFolderProps = Pick<FilegroveSharedProps, 'onOpenFolder'> & {
  allowDownload: boolean;
  reader: SharedItemReader;
  root: PublicNode;
};

/** A link to a folder. The visitor can go into the folders inside. */
export function SharedFolder({
  allowDownload,
  onOpenFolder,
  reader,
  root,
}: SharedFolderProps): ReactElement {
  const { messages } = useFilegrove();
  const download = useSharedDownload(reader);
  const [foldersInside, setFoldersInside] = useState<PublicNode[]>([]);
  const [preview, setPreview] = useState<OpenPreview | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const folder = foldersInside.at(-1) ?? root;

  return (
    <>
      <div className={styles.header}>
        <SharedPath
          folders={[root, ...foldersInside]}
          onOpen={(depth) => {
            setFoldersInside(foldersInside.slice(0, depth));
          }}
        />
        {onOpenFolder && (
          <Button
            onPress={() => {
              onOpenFolder(folder.id);
            }}
          >
            {messages.openInDrive}
          </Button>
        )}
      </div>
      {error && (
        <Notice
          error={error}
          onDismiss={() => {
            setError(null);
          }}
        />
      )}
      <SharedList
        folderId={folder.id}
        key={folder.id}
        onDownload={
          allowDownload
            ? (fileId) => {
                setError(null);
                download(fileId).catch(setError);
              }
            : undefined
        }
        onOpenFolder={(newFolder) => {
          setFoldersInside([...foldersInside, newFolder]);
        }}
        onPreview={setPreview}
        reader={reader}
      />
      {preview && (
        <PreviewDialog
          {...preview}
          getUrl={(fileId, signal) => reader.getUrl(fileId, 'inline', signal)}
          onClose={() => {
            setPreview(null);
          }}
          onDownload={allowDownload ? download : undefined}
        />
      )}
    </>
  );
}
