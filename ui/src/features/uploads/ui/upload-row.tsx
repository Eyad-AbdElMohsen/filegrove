import type { ReactElement } from 'react';
import { GridListItem } from 'react-aria-components';
import type { UploadItem } from '../types.js';
import { UploadActions } from './upload-actions.js';
import { UploadProgressBar } from './upload-progress-bar.js';
import styles from './upload-row.module.css';
import { UploadState } from './upload-state.js';

type UploadRowProps = { item: UploadItem };

export function UploadRow({ item }: UploadRowProps): ReactElement {
  const { fileName, id, sentBytes, sizeBytes, status } = item;

  return (
    <GridListItem className={styles.row} id={id} textValue={fileName}>
      <div className={styles.details}>
        <bdi className={styles.name}>{fileName}</bdi>
        <UploadState item={item} />
        {(status === 'sending' || status === 'paused') && (
          <UploadProgressBar
            label={fileName}
            percent={sizeBytes === 0 ? 0 : (sentBytes / sizeBytes) * 100}
          />
        )}
      </div>
      {/* While core puts the file together, it is too late to stop. */}
      {status !== 'finishing' && status !== 'done' && (
        <UploadActions item={item} />
      )}
    </GridListItem>
  );
}
