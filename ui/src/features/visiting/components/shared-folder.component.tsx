import { useState } from 'react';
import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Button } from '../../../common/components/button.component.js';
import { Notice } from '../../../common/components/notice.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { PreviewDialog } from '../../preview/components/preview-dialog.component.js';
import type { OpenPreview } from '../../preview/types/open-preview.type.js';
import type { FilegroveSharedProps } from '../../../types/filegrove-shared-props.type.js';
import { useSharedDownload } from '../hooks/use-shared-download.hook.js';
import type { SharedItemReader } from '../types/shared-item-reader.type.js';
import styles from './shared-folder.module.css';
import { SharedList } from './shared-list.component.js';
import { SharedPath } from './shared-path.component.js';

/** A link to a folder. The visitor can go into the folders inside. */
export function SharedFolder({
  allowDownload,
  onOpenFolder,
  reader,
  root,
}: Pick<FilegroveSharedProps, 'onOpenFolder'> & {
  allowDownload: boolean;
  reader: SharedItemReader;
  root: Schemas['PublicNodeResponseDto'];
}): ReactElement {
  const { messages } = useFilegrove();
  const download = useSharedDownload(reader);
  const [foldersInside, setFoldersInside] = useState<
    Schemas['PublicNodeResponseDto'][]
  >([]);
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
          getUrl={(fileId, signal) =>
            reader.getFileUrl(fileId, 'inline', signal)
          }
          onClose={() => {
            setPreview(null);
          }}
          onDownload={allowDownload ? download : undefined}
        />
      )}
    </>
  );
}
