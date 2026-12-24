import { Download } from 'lucide-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { Button } from '../../../common/components/button.component.js';
import { Notice } from '../../../common/components/notice.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { NodeProperty } from '../../drive/components/node-property.component.js';
import { PreviewContent } from '../../preview/components/preview-content.component.js';
import { useSharedDownload } from '../hooks/use-shared-download.hook.js';
import type { SharedItemReader } from '../types/shared-item-reader.type.js';
import styles from './shared-file.module.css';

/** A link to one file, which fills the page. */
export function SharedFile({
  allowDownload,
  file,
  reader,
}: {
  allowDownload: boolean;
  file: Schemas['PublicNodeResponseDto'];
  reader: SharedItemReader;
}): ReactElement {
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
          getUrl={(fileId, signal) =>
            reader.getFileUrl(fileId, 'inline', signal)
          }
        />
      </div>
    </>
  );
}
