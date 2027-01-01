import type { PublicNode } from '@filegrove/sdk';
import { Download } from 'lucide-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { Button } from '../../../shared/ui/button.js';
import { Notice } from '../../../shared/ui/notice.js';
import { NodeProperty } from '../../items/index.js';
import { PreviewContent } from '../../preview/index.js';
import { useSharedDownload } from '../hooks/use-shared-download.js';
import type { SharedItemReader } from '../types.js';
import styles from './shared-file.module.css';

type SharedFileProps = {
  allowDownload: boolean;
  file: PublicNode;
  reader: SharedItemReader;
};

/** A link to one file, which fills the page. */
export function SharedFile({
  allowDownload,
  file,
  reader,
}: SharedFileProps): ReactElement {
  const { messages } = useFilegrove();
  const download = useSharedDownload(reader);
  const [error, setError] = useState<Error | null>(null);

  return (
    <>
      <div className={styles.header}>
        <div className={styles.details}>
          <h2 className={styles.name}>
            <bdi>{file.name}</bdi>
          </h2>
          <p className={styles.size}>
            <NodeProperty column="size" node={file} />
          </p>
        </div>
        {allowDownload && (
          <Button
            icon={Download}
            onPress={() => {
              setError(null);
              download(file.id).catch(setError);
            }}
          >
            {messages.actions.download}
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
      <div className={styles.content}>
        <PreviewContent
          file={file}
          getUrl={(fileId, signal) => reader.getUrl(fileId, 'inline', signal)}
        />
      </div>
    </>
  );
}
