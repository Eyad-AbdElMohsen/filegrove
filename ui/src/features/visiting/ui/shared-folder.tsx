import type { PublicNode } from '@filegrove/sdk';
import { useState } from 'react';
import type { ReactElement } from 'react';
import type { FilegroveSharedProps } from '../../../shared/types.js';
import { Notice } from '../../../shared/ui/notice.js';
import { PreviewDialog } from '../../preview/index.js';
import type { OpenPreview } from '../../preview/index.js';
import { useOpenFolders } from '../hooks/use-open-folders.js';
import { useSharedDownload } from '../hooks/use-shared-download.js';
import type { SharedItemReader } from '../types.js';
import { SharedFolderHeader } from './shared-folder-header.js';
import { SharedList } from './shared-list.js';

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
  const download = useSharedDownload(reader);
  const { folder, folders, goBackTo, openFolder } = useOpenFolders(root);
  const [preview, setPreview] = useState<OpenPreview | null>(null);
  const [error, setError] = useState<Error | null>(null);

  function dismissError(): void {
    setError(null);
  }

  function downloadFromList(fileId: string): void {
    dismissError();
    download(fileId).catch(setError);
  }

  return (
    <>
      <SharedFolderHeader
        folder={folder}
        folders={folders}
        onOpen={goBackTo}
        onOpenFolder={onOpenFolder}
      />
      {error && <Notice error={error} onDismiss={dismissError} />}
      <SharedList
        folderId={folder.id}
        key={folder.id}
        onDownload={allowDownload ? downloadFromList : undefined}
        onOpenFolder={openFolder}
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
